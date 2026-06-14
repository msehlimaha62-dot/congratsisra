/* ============================================================
   main.js — orchestrates page-load reveal, scroll reveals,
   a pastel confetti burst, and the "Run the tour" autoscroll.
   Built defensively: if anything fails, content still shows.
   ============================================================ */
(function () {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const editor = document.getElementById("editor");
  const reveal = document.getElementById("reveal");

  function showReveal() {
    if (!reveal) return;
    reveal.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      reveal.classList.add("is-in");
      burstConfetti();
    }));
    if (editor) {
      editor.classList.add("fade-out");
      setTimeout(() => { editor.style.display = "none"; }, 650);
    }
  }

  // ---- page load sequence ----
  if (reduceMotion || typeof window.runEditor !== "function") {
    if (editor) editor.style.display = "none";
    showReveal();
  } else {
    // safety net: if the editor animation stalls, reveal anyway
    const failsafe = setTimeout(showReveal, 12000);
    window.runEditor(() => { clearTimeout(failsafe); showReveal(); });
  }

  // ---- scroll reveals ----
  function armReveals() {
    const items = document.querySelectorAll(".commit, .g-item, .stat");
    if (!("IntersectionObserver" in window) || reduceMotion) {
      items.forEach((el) => el.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          const el = e.target;
          const delay = el.classList.contains("g-item")
            ? (parseInt(el.dataset.idx || 0, 10) % 3) * 80 : 0;
          setTimeout(() => el.classList.add("is-in"), delay);
          io.unobserve(el);
        }
      });
    }, { threshold: 0.12 });
    items.forEach((el) => io.observe(el));
  }
  // gallery items are created by gallery.js on the same tick; arm next frame
  requestAnimationFrame(armReveals);

  // ---- confetti burst (pastel) ----
  function burstConfetti() {
    if (reduceMotion) return;
    const canvas = document.getElementById("confetti");
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext("2d");
    const DPR = Math.min(window.devicePixelRatio || 1, 2);
    function size() {
      canvas.width = window.innerWidth * DPR;
      canvas.height = window.innerHeight * DPR;
    }
    size();
    const colors = ["#FFF2B6", "#F6E38F", "#CFE7D6", "#A7C7D9", "#F3C7B6"];
    const N = 120;
    const cx = canvas.width / 2, cy = canvas.height * 0.32;
    const parts = Array.from({ length: N }, () => {
      const a = Math.random() * Math.PI * 2;
      const sp = (4 + Math.random() * 7) * DPR;
      return {
        x: cx, y: cy,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 4 * DPR,
        g: 0.12 * DPR + Math.random() * 0.08 * DPR,
        s: (5 + Math.random() * 7) * DPR,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.3,
        c: colors[(Math.random() * colors.length) | 0],
        life: 0,
        max: 90 + Math.random() * 50,
      };
    });
    let raf;
    function frame() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = 0;
      for (const p of parts) {
        if (p.life > p.max) continue;
        alive++;
        p.life++;
        p.vy += p.g;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, 1 - p.life / p.max);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6);
        ctx.restore();
      }
      if (alive > 0) raf = requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    cancelAnimationFrame(raf);
    frame();
  }

  // ---- "Run the tour" autoscroll (hold to pause) ----
  const tourBtn = document.getElementById("tourBtn");
  let tourRAF = null, tourActive = false, paused = false;
  const SPEED = 0.6; // px per frame — gentle

  function tourStep() {
    if (!tourActive) return;
    if (!paused) {
      window.scrollBy(0, SPEED);
      const atBottom = window.innerHeight + window.scrollY >=
        document.body.scrollHeight - 2;
      if (atBottom) { stopTour(); return; }
    }
    tourRAF = requestAnimationFrame(tourStep);
  }
  function startTour() {
    if (tourActive) { stopTour(); return; }
    tourActive = true; paused = false;
    if (tourBtn) tourBtn.innerHTML = '❚❚ Touring… <span class="tour-hint">(hold the screen to pause · tap button to stop)</span>';
    tourRAF = requestAnimationFrame(tourStep);
  }
  function stopTour() {
    tourActive = false; paused = false;
    cancelAnimationFrame(tourRAF);
    if (tourBtn) tourBtn.innerHTML = '▶ Run the tour <span class="tour-hint">(hold to pause)</span>';
  }

  if (tourBtn) {
    tourBtn.addEventListener("click", startTour);

    // Reels-style: hold a finger anywhere on the screen to pause,
    // lift it to resume. Only active while the tour is running.
    const pause = () => { if (tourActive) paused = true; };
    const resume = () => { if (tourActive) paused = false; };

    // pointer events cover both touch and mouse on modern browsers…
    document.addEventListener("pointerdown", (e) => {
      // let the button's own tap (start/stop) behave normally
      if (e.target.closest(".tour-btn")) return;
      pause();
    }, { passive: true });
    document.addEventListener("pointerup", resume, { passive: true });
    document.addEventListener("pointercancel", resume, { passive: true });

    // …plus a touch fallback for older iOS Safari
    document.addEventListener("touchstart", (e) => {
      if (e.target.closest(".tour-btn")) return;
      pause();
    }, { passive: true });
    document.addEventListener("touchend", resume, { passive: true });
    document.addEventListener("touchcancel", resume, { passive: true });

    // if the page loses focus (e.g. user switches apps), don't keep scrolling
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) paused = true; else resume();
    });
  }

  window.addEventListener("resize", () => {
    const canvas = document.getElementById("confetti");
    if (canvas) { canvas.width = canvas.width; }
  });
})();
