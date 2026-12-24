const http = require('node:http');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('D:/rj/hua-playwright-e2e/node_modules/playwright');

const root = __dirname;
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

for (const [siteAsset, clientAsset] of assetPairs) {
  const siteFile = path.join(root, siteAsset);
  const clientFile = path.resolve(root, clientAsset);
  assert(fs.existsSync(siteFile), `missing website asset: ${siteAsset}`);
  assert(fs.existsSync(clientFile), `missing client asset: ${clientAsset}`);
  assert(sha256(siteFile) === sha256(clientFile), `asset mismatch: ${siteAsset} != ${clientAsset}`);
}

const server = http.createServer((request, response) => {
  const relative = decodeURIComponent(request.url.split('?')[0]).replace(/^\/+/, '') || 'index.html';
  const file = path.resolve(root, relative);
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    response.writeHead(404);
    response.end();
    return;
  }
  response.writeHead(200, { 'content-type': path.extname(file) === '.html' ? 'text/html; charset=utf-8' : 'application/octet-stream' });
  fs.createReadStream(file).pipe(response);
});

(async () => {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const url = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
      const page = await (await browser.newContext({ viewport })).newPage();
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
        || !result.featureModalHidden) {
        throw new Error('website verification failed');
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
      await page.context().close();
    }
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
