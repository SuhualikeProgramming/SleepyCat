(() => {
  const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  if (reduceMotion || !window.HTMLCanvasElement) return;

  const roots = document.querySelectorAll("[data-mascot-live]");
  if (!roots.length) return;

  const loadImage = (img) =>
    new Promise((resolve) => {
      if (!img) return resolve(null);
      const src = img.currentSrc || img.src;
      if (!src) return resolve(null);
      const probe = new Image();
      probe.decoding = "async";
      probe.onload = () => resolve(probe);
      probe.onerror = () => resolve(null);
      probe.src = src;
    });

  const clamp = (min, max, value) => Math.max(min, Math.min(max, value));

  function initRoot(root) {
    const kind = root.dataset.mascotLive || "cat";
    const baseImg = root.querySelector("img:not(.rocket-flame)");
    const flameImg = root.querySelector("img.rocket-flame");
    if (!baseImg) return;

    Promise.all([loadImage(baseImg), loadImage(flameImg)]).then(([base, flame]) => {
      if (!base || !base.naturalWidth) return;

      const canvas = document.createElement("canvas");
      canvas.className = "mascot-canvas";
      canvas.setAttribute("aria-hidden", "true");
      canvas.style.cssText = [
        "position:absolute",
        "left:-8%",
        "top:-8%",
        "width:116%",
        "height:116%",
        "z-index:2",
        "display:block",
        "pointer-events:none",
      ].join(";");
      root.appendChild(canvas);

      const ctx = canvas.getContext("2d", { alpha: true });
      if (!ctx) {
        canvas.remove();
        return;
      }

      let width = 0;
      let height = 0;
      let scale = 1;
      let boxX = 0;
      let boxY = 0;
      let boxW = 0;
      let boxH = 0;
      let baseBox = null;
      let flameBox = null;
      let shadow = null;
      let visible = true;
      let running = false;
      let frameId = 0;
      let lastPaint = 0;
      const startAt = performance.now();

      function buildShadow() {
        if (kind !== "cat" || typeof ctx.filter !== "string") return;
        const off = document.createElement("canvas");
        off.width = width;
        off.height = height;
        const sctx = off.getContext("2d");
        if (!sctx) return;
        sctx.clearRect(0, 0, width, height);
        sctx.filter = "blur(" + Math.max(1, Math.round(15 * scale)) + "px)";
        sctx.globalAlpha = 0.28;
        sctx.drawImage(base, boxX, boxY, boxW, boxH);
        sctx.filter = "none";
        sctx.globalCompositeOperation = "source-in";
        sctx.fillStyle = "#0b1513";
        sctx.fillRect(0, 0, width, height);
        shadow = off;
      }

      function resize() {
        const rect = root.getBoundingClientRect();
        if (rect.width < 2 || rect.height < 2) return;
        const dpr = window.devicePixelRatio || 1;
        const nextScale = clamp(2, 2.5, Math.max(2, dpr * 1.25));
        const nextW = Math.max(2, Math.round(rect.width * nextScale));
        const nextH = Math.max(2, Math.round(rect.height * nextScale));
        if (nextW === width && nextH === height) return;
        width = canvas.width = nextW;
        height = canvas.height = nextH;
        scale = nextScale;
        boxW = width / 1.16;
        boxH = height / 1.16;
        boxX = (width - boxW) / 2;
        boxY = (height - boxH) / 2;
        baseBox = fitBox(base);
        flameBox = flame ? fitBox(flame) : null;
        buildShadow();
        paint(performance.now(), true);
      }

      function fitBox(img) {
        const sourceW = img.naturalWidth || 1;
        const sourceH = img.naturalHeight || 1;
        const ratio = Math.min(boxW / sourceW, boxH / sourceH);
        const drawW = sourceW * ratio;
        const drawH = sourceH * ratio;
        return {
          x: boxX + (boxW - drawW) / 2,
          y: boxY + (boxH - drawH) / 2,
          w: drawW,
          h: drawH,
        };
      }

      function paint(now, force) {
        if (!width || !height || !baseBox) return;
        if (!force && now - lastPaint < 30) return;
        lastPaint = now;
        const t = (now - startAt) / 1000;

        ctx.clearRect(0, 0, width, height);

        if (kind === "hua") {
          const phase = t * (Math.PI * 2 / 7.2);
          const bob = Math.sin(phase) * 0.014 * boxH;
          const rot = Math.sin(t * (Math.PI * 2 / 9.4)) * 0.0045;

          ctx.save();
          ctx.translate(width / 2, height / 2 + bob);
          ctx.rotate(rot);
          ctx.drawImage(base, baseBox.x - width / 2, baseBox.y - height / 2, baseBox.w, baseBox.h);
          ctx.restore();

          if (flame && flameBox) {
            const originX = flameBox.x + flameBox.w * 0.579;
            const originY = flameBox.y + flameBox.h * 0.753;
            const f = t * (Math.PI * 2 / 0.95);
            const flameSx = 1 + Math.sin(f) * 0.016 + Math.sin(f * 1.7 + 0.8) * 0.008;
            const flameSy = 1 + Math.sin(f + 0.6) * 0.032 + Math.sin(f * 2.1) * 0.012;
            const skew = Math.tan(Math.sin(f * 0.9 + 0.4) * 0.018);

            ctx.save();
            ctx.translate(width / 2, height / 2 + bob);
            ctx.rotate(rot);
            ctx.translate(-width / 2, -height / 2);
            ctx.translate(originX, originY);
            ctx.transform(1, 0, skew, 1, 0, 0);
            ctx.scale(flameSx, flameSy);
            ctx.translate(-originX, -originY);
            ctx.drawImage(flame, flameBox.x, flameBox.y, flameBox.w, flameBox.h);
            ctx.restore();
          }
          return;
        }

        const phase = t * (Math.PI * 2 / 5.8);
        const bob = Math.sin(phase) * 0.011 * boxH;
        const rot = Math.sin(phase * 0.83) * 0.0055;
        const breathX = 1 + Math.sin(phase * 0.7) * 0.0045;
        const breathY = 1 - Math.cos(phase * 0.7) * 0.0032;
        const pivotX = width / 2;
        const pivotY = height * 0.62;

        ctx.save();
        ctx.translate(pivotX, pivotY + bob);
        ctx.rotate(rot);
        ctx.scale(breathX, breathY);
        ctx.translate(-pivotX, -pivotY);

        if (shadow) {
          ctx.save();
          ctx.globalAlpha = 0.46;
          ctx.drawImage(shadow, 0, boxH * 0.025, width, height);
          ctx.restore();
        }
        ctx.drawImage(base, baseBox.x, baseBox.y, baseBox.w, baseBox.h);
        ctx.restore();
      }

      function loop(now) {
        if (!running) return;
        if (visible && !document.hidden) paint(now, false);
        frameId = requestAnimationFrame(loop);
      }

      function start() {
        if (running) return;
        running = true;
        frameId = requestAnimationFrame(loop);
      }

      function stop() {
        running = false;
        if (frameId) cancelAnimationFrame(frameId);
        frameId = 0;
      }

      resize();
      if (!width || !height) {
        const retry = () => {
          resize();
          if (width && height) root.classList.add("mascot-live-ready");
        };
        requestAnimationFrame(retry);
      } else {
        root.classList.add("mascot-live-ready");
      }

      if (window.ResizeObserver) {
        const observer = new ResizeObserver(() => {
          resize();
          if (width && height) root.classList.add("mascot-live-ready");
        });
        observer.observe(root);
      } else {
        window.addEventListener("resize", resize, { passive: true });
      }

      if (window.IntersectionObserver) {
        const io = new IntersectionObserver(
          (entries) => {
            visible = entries.some((entry) => entry.isIntersecting);
            if (visible) start();
            else stop();
          },
          { threshold: 0.05 }
        );
        io.observe(root);
      } else {
        start();
      }

      document.addEventListener("visibilitychange", () => {
        if (document.hidden) stop();
        else if (visible) start();
      });
    });
  }

  roots.forEach(initRoot);
})();
