const http = require('node:http');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.HUA_PLAYWRIGHT_MODULE || 'playwright');

const websiteRoot = __dirname;
const siteRootArg = process.argv.find((argument) => argument.startsWith('--site-root='));
const baseUrlArg = process.argv.find((argument) => argument.startsWith('--base-url='));
const mainSiteRoot = path.resolve(
  process.env.HUA_MAIN_SITE_ROOT
    || (siteRootArg ? siteRootArg.slice('--site-root='.length) : '')
    || path.join(__dirname, '..', 'main-site')
);
const expectedChips = ['VPN 代理', 'AI Agent', 'AI 助手', 'AI 反向代理', '项目助手', '远程控制'];
const assetPairs = [
  ['assets/vpn-menu.png', '../res/cat/vpn-menu.png'],
  ['assets/agent.png', '../res/cat/agent-menu.png'],
  ['assets/assistant.png', '../res/cat/assistant-menu.png'],
  ['assets/reverse.png', '../res/cat/reverse.png'],
  ['assets/remote-menu.png', '../res/cat/remote-menu.png'],
  ['assets/project-assistant.png', '../res/cat/project-assistant-menu.png'],
];
const sha256 = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};
const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
};
const legalHrefs = ['/legal.html#privacy', '/legal.html#terms', '/legal.html#security'];

for (const [siteAsset, clientAsset] of assetPairs) {
  const siteFile = path.join(websiteRoot, siteAsset);
  const clientFile = path.resolve(websiteRoot, clientAsset);
  assert(fs.existsSync(siteFile), `missing website asset: ${siteAsset}`);
  assert(fs.existsSync(clientFile), `missing client asset: ${clientAsset}`);
  assert(sha256(siteFile) === sha256(clientFile), `asset mismatch: ${siteAsset} != ${clientAsset}`);
}

assert(fs.existsSync(path.join(mainSiteRoot, 'legal.html')), `missing main site legal page: ${mainSiteRoot}`);

const server = http.createServer((request, response) => {
  let pathname;
  try {
    pathname = decodeURIComponent(request.url.split('?')[0]);
  } catch {
    response.writeHead(400);
    response.end();
    return;
  }
  let allowedRoot = mainSiteRoot;
  let relative;
  if (pathname === '/sleepy-cat' || pathname.startsWith('/sleepy-cat/')) {
    allowedRoot = websiteRoot;
    relative = pathname.slice('/sleepy-cat'.length).replace(/^\/+/, '') || 'index.html';
  } else {
    relative = pathname.replace(/^\/+/, '') || 'index.html';
  }
  let file = path.resolve(allowedRoot, relative);
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
    file = path.join(file, 'index.html');
  }
  if (!file.startsWith(allowedRoot + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    response.writeHead(404);
    response.end();
    return;
  }
  response.writeHead(200, {
    'cache-control': 'no-store',
    'content-type': contentTypes[path.extname(file).toLowerCase()] || 'application/octet-stream',
  });
  fs.createReadStream(file).pipe(response);
});

async function collectPageIssues(page, origin) {
  const issues = [];
  page.on('pageerror', (error) => issues.push(`pageerror: ${error.message}`));
  page.on('response', (response) => {
    if (response.url().startsWith(origin) && response.status() >= 400) {
      issues.push(`http ${response.status()}: ${response.url()}`);
    }
  });
  page.on('requestfailed', (request) => {
    if (request.url().startsWith(origin)) {
      issues.push(`requestfailed: ${request.url()} (${request.failure()?.errorText || 'unknown'})`);
    }
  });
  return issues;
}

async function verifyCompliancePage(context, origin, pagePath, label, viewport) {
  const page = await context.newPage();
  const issues = await collectPageIssues(page, origin);
  await page.goto(`${origin}${pagePath}`, { waitUntil: 'networkidle' });
  const noticeClose = page.locator('[data-hf-notice] .hf-notice-close');
  if (await noticeClose.isVisible().catch(() => false)) {
    await noticeClose.click();
    await page.waitForTimeout(520);
  }
  const result = await page.evaluate((expectedLegalHrefs) => {
    const links = [...document.querySelectorAll('a')].map((link) => link.getAttribute('href') || '');
    const text = document.body.innerText;
    const themeButtons = document.querySelectorAll('[data-theme-set]');
    const legalSections = ['privacy', 'terms', 'security']
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    return {
      overflow: document.documentElement.scrollWidth - innerWidth,
      missingLegalHrefs: expectedLegalHrefs.filter((href) => !links.includes(href)),
      hasIcp: text.includes('粤ICP备2026203710号'),
      usedOldIcp: text.includes('粤ICP备2026203710号-1'),
      forbidden: ['海外平台 · 需 VPN', '中国大陆通常需要先连接 VPN', '中国大陆需开启代理', '不要求双方拥有公网 IP', '0 上传', '面向团队']
        .filter((phrase) => text.includes(phrase)),
      canvas: Boolean(document.getElementById('ambientCanvas')),
      themeButtonCount: themeButtons.length,
      theme: document.documentElement.getAttribute('data-theme') || '',
      legalTitle: document.getElementById('legalTitle')?.textContent.trim() || '',
      legalHeadings: legalSections.map((section) => section.querySelector('h2')?.textContent.trim() || ''),
      sectionCount: legalSections.length,
    };
  }, legalHrefs);
  await page.locator('[data-theme-set="jade"]').click();
  await page.waitForTimeout(120);
  result.jadeTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
  await page.locator('[data-theme-set="cat"]').click();
  await page.waitForTimeout(120);
  result.restoredTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
  const isLegal = pagePath === '/legal.html';
  const ok = result.overflow <= 1
    && result.missingLegalHrefs.length === 0
    && result.hasIcp
    && !result.usedOldIcp
    && result.forbidden.length === 0
    && result.canvas
    && result.themeButtonCount >= 5
    && result.jadeTheme === 'jade'
    && result.restoredTheme === 'cat'
    && (!isLegal || (result.sectionCount === 3
      && result.legalHeadings.join('|') === '隐私政策|用户协议|安全与联系'
      && result.legalTitle.length > 0));
  if (!ok || issues.length > 0) {
    throw new Error(`compliance page verification failed (${label} ${viewport.width}x${viewport.height}): ${JSON.stringify({ result, issues })}`);
  }
  console.log(JSON.stringify({ check: 'compliance', label, viewport, legalPage: isLegal, ok }));
  await page.close();
}

(async () => {
  let origin;
  let serverStarted = false;
  if (baseUrlArg) {
    origin = baseUrlArg.slice('--base-url='.length).replace(/\/+$/, '');
  } else {
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    serverStarted = true;
    origin = `http://127.0.0.1:${server.address().port}`;
  }
  const url = `${origin}/sleepy-cat/`;
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
      const context = await browser.newContext({ viewport, locale: 'zh-CN' });
      const page = await context.newPage();
      const issues = await collectPageIssues(page, origin);
      await page.goto(url, { waitUntil: 'networkidle' });
      const result = await page.evaluate(() => {
        const rect = (element) => {
          const bounds = element.getBoundingClientRect();
          return { x: bounds.x, y: bounds.y, width: bounds.width, height: bounds.height, bottom: bounds.bottom };
        };
        const chips = [...document.querySelectorAll('.orbit-chip')].map((element) => {
          const bounds = rect(element);
          return {
            text: element.textContent.trim(),
            visible: getComputedStyle(element).display !== 'none' && bounds.width > 0 && bounds.height > 0,
            x: bounds.x,
            y: bounds.y,
            width: bounds.width,
            height: bounds.height,
            bottom: bounds.bottom,
          };
        });
        const overlaps = [];
        for (let i = 0; i < chips.length; i++) {
          for (let j = i + 1; j < chips.length; j++) {
            const left = chips[i];
            const right = chips[j];
            if (left.x < right.x + right.width && left.x + left.width > right.x
              && left.y < right.y + right.height && left.y + left.height > right.y) {
              overlaps.push([left.text, right.text]);
            }
          }
        }
        const stage = rect(document.querySelector('.stage'));
        const dock = rect(document.querySelector('.scene-dock'));
        const dockOverlaps = chips.filter((chip) => chip.x < dock.x + dock.width
          && chip.x + chip.width > dock.x
          && chip.y < dock.y + dock.height
          && chip.bottom > dock.y);
        const outsideStage = chips.filter((chip) => chip.x < stage.x - 1
          || chip.x + chip.width > stage.x + stage.width + 1
          || chip.y < stage.y - 1
          || chip.bottom > stage.bottom + 1);
        const nav = getComputedStyle(document.querySelector('nav'));
        const before = getComputedStyle(document.querySelector('nav'), '::before');
        const downloadLinks = [...document.querySelectorAll('a')]
          .filter((link) => link.textContent.includes('下载瞌睡猫.exe'))
          .map((link) => link.getAttribute('href'));
        const features = [...document.querySelectorAll('.feature')].map((card) => card.dataset.feature);
        const featureHeadings = [...document.querySelectorAll('.feature h3')].map((heading) => heading.textContent.trim());
        const technicalPattern = /mihomo|webview2|openai|ecdh|aes-gcm|12\s*路|并发探测|内核|回环|mcp|hook|skills|langgraph|sqlite|请求参数|120\s*fps|签名更新校验|单实例与托盘驻留/i;
        const featureHasTechnical = technicalPattern.test(document.querySelector('.feature-grid').innerText);
        const featureModal = document.getElementById('featureModal');
        const links = [...document.querySelectorAll('a')].map((link) => link.getAttribute('href') || '');
        const bodyText = document.body.innerText;
        return {
          chips,
          overlaps,
          dockOverlaps: dockOverlaps.map((chip) => chip.text),
          outsideStage: outsideStage.map((chip) => chip.text),
          overflow: document.documentElement.scrollWidth - innerWidth,
          navBackground: nav.backgroundColor,
          navMask: before.maskImage || before.webkitMaskImage || '',
          navBackgroundImage: before.backgroundImage,
          downloadLinks,
          features,
          featureHeadings,
          featureHasTechnical,
          featureModalHidden: featureModal.hidden,
          missingLegalHrefs: ['/legal.html#privacy', '/legal.html#terms', '/legal.html#security']
            .filter((href) => !links.includes(href)),
          hasIcp: bodyText.includes('粤ICP备2026203710号'),
          usedOldIcp: bodyText.includes('粤ICP备2026203710号-1'),
          forbidden: ['海外平台 · 需 VPN', '中国大陆通常需要先连接 VPN', '中国大陆需开启代理', '不要求双方拥有公网 IP', '0 上传', '面向团队']
            .filter((phrase) => bodyText.includes(phrase)),
        };
      });
      console.log(JSON.stringify({ viewport, result }));
      if (JSON.stringify(result.chips.map((chip) => chip.text)) !== JSON.stringify(expectedChips)
        || result.chips.some((chip) => !chip.visible)
        || result.chips.some((chip) => chip.y < 0 || chip.bottom > viewport.height)
        || result.overlaps.length > 0
        || result.dockOverlaps.length > 0
        || result.outsideStage.length > 0
        || result.overflow > 1
        || result.navBackground !== 'rgba(0, 0, 0, 0)'
        || !result.navMask.includes('gradient')
        || !result.navBackgroundImage.includes('linear-gradient')
        || result.downloadLinks.length !== 2
        || result.downloadLinks.some((link) => link !== 'https://suhua.love/sleepy-cat/download/瞌睡猫.exe')
        || JSON.stringify(result.features) !== JSON.stringify(['vpn','agent','reverse','assistant','project','remote'])
        || JSON.stringify(result.featureHeadings) !== JSON.stringify(['VPN 代理','AI Agent','AI 反向代理','AI 助手','项目助手','远程控制'])
        || result.featureHasTechnical
        || !result.featureModalHidden
        || result.missingLegalHrefs.length > 0
        || !result.hasIcp
        || result.usedOldIcp
        || result.forbidden.length > 0
        || issues.length > 0) {
        throw new Error(`website verification failed: ${JSON.stringify({ result, issues })}`);
      }
      const featureKey = viewport.width < 600 ? 'project' : 'agent';
      await page.locator(`[data-feature="${featureKey}"]`).click();
      await page.waitForTimeout(500);
      const modal = await page.evaluate(() => ({
        hidden: document.getElementById('featureModal').hidden,
        title: document.getElementById('featureModalTitle').textContent.trim(),
        body: document.getElementById('featureModalBody').innerText.trim(),
        dialogClass: document.getElementById('featureDialog').className,
        overflow: document.body.style.overflow,
      }));
      if (modal.hidden || modal.title !== (featureKey === 'project' ? '项目助手' : 'AI Agent')
        || !modal.body.includes('核心能力') || !modal.body.includes('使用特点')
        || /mihomo|webview2|openai|ecdh|aes-gcm|12\s*路|并发探测|内核|回环|mcp|hook|skills|langgraph|sqlite|请求参数|120\s*fps|签名更新校验|单实例与托盘驻留/i.test(modal.body)
        || modal.dialogClass.includes('dark') !== (featureKey === 'remote')
        || modal.overflow !== 'hidden') {
        throw new Error(`feature modal verification failed: ${JSON.stringify(modal)}`);
      }
      await page.locator('#featureClose').click();
      await page.waitForTimeout(100);
      const closed = await page.evaluate(() => ({ hidden: document.getElementById('featureModal').hidden, overflow: document.body.style.overflow }));
      if (!closed.hidden || closed.overflow !== '') throw new Error('feature modal close failed');
      await page.close();
      for (const [pagePath, label] of [['/', 'main'], ['/hua-fun/', 'hua-fun'], ['/legal.html', 'legal']]) {
        await verifyCompliancePage(context, origin, pagePath, label, viewport);
      }
      await context.close();
    }
  } finally {
    await browser.close();
    if (serverStarted) {
      await new Promise((resolve) => server.close(resolve));
    }
  }
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
