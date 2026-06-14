/* ============================================================
   gallery.js — builds two photo grids (everyday + graduation)
   with a shared lightbox (keyboard + swipe).
   ============================================================ */
(function () {
  const lifePhotos = [
    { src: "assets/life01.jpg", alt: "Isra in green trousers and a white blouse" },
    { src: "assets/life07.jpg", alt: "Isra in an apricot outfit" },
    { src: "assets/life02.jpg", alt: "Isra in an orange cardigan" },
    { src: "assets/life11.jpg", alt: "Isra outdoors on a sunny day" },
    { src: "assets/life08.jpg", alt: "Isra in a blue gingham top" },
    { src: "assets/life04.jpg", alt: "Isra in a denim jacket" },
    { src: "assets/life05.jpg", alt: "Isra in a pink turtleneck at a cafe" },
    { src: "assets/life03.jpg", alt: "Isra in a white shirt and brown trousers" },
    { src: "assets/life09.jpg", alt: "Isra in a blue gingham top, looking aside" },
    { src: "assets/life06.jpg", alt: "Isra in a classroom" },
    { src: "assets/life12.jpg", alt: "Isra in a pink sweater" },
    { src: "assets/life10.jpg", alt: "Isra in a denim shirt" },
  ];

  const gradPhotos = [
    { src: "assets/grad08.jpg", alt: "Isra in a black scarf on graduation day" },
    { src: "assets/grad01.jpg", alt: "Isra with her family on graduation day" },
    { src: "assets/grad02.jpg", alt: "Isra and a friend under the Faculté des Sciences sign" },
    { src: "assets/grad03.jpg", alt: "Isra and a friend holding blue bouquets" },
    { src: "assets/grad06.jpg", alt: "Isra with her group of friends" },
    { src: "assets/grad04.jpg", alt: "Isra and a friend walking together" },
    { src: "assets/grad05.jpg", alt: "Isra with a mentor at the faculty gate" },
    { src: "assets/grad07.jpg", alt: "A playful cap-toss graduation moment" },
  ];

  function buildGrid(id, photos) {
    const grid = document.getElementById(id);
    if (!grid) return;
    photos.forEach((p, idx) => {
      const fig = document.createElement("figure");
      fig.className = "g-item";
      fig.dataset.idx = idx;
      const img = document.createElement("img");
      img.src = p.src;
      img.alt = p.alt;
      img.loading = idx < 6 ? "eager" : "lazy";
      fig.appendChild(img);
      fig.addEventListener("click", () => openLightbox(photos, idx));
      grid.appendChild(fig);
    });
  }

  buildGrid("gallery-life", lifePhotos);
  buildGrid("gallery-grad", gradPhotos);

  // ---- shared lightbox ----
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  let activeSet = lifePhotos;
  let current = 0;

  function show() {
    lbImg.src = activeSet[current].src;
    lbImg.alt = activeSet[current].alt;
  }
  function openLightbox(set, idx) {
    activeSet = set; current = idx; show();
    lb.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeLightbox() {
    lb.hidden = true;
    document.body.style.overflow = "";
  }
  function step(dir) {
    current = (current + dir + activeSet.length) % activeSet.length;
    show();
  }

  document.getElementById("lbClose")?.addEventListener("click", closeLightbox);
  document.getElementById("lbPrev")?.addEventListener("click", (e) => { e.stopPropagation(); step(-1); });
  document.getElementById("lbNext")?.addEventListener("click", (e) => { e.stopPropagation(); step(1); });
  lb?.addEventListener("click", (e) => { if (e.target === lb) closeLightbox(); });

  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowLeft") step(-1);
    else if (e.key === "ArrowRight") step(1);
  });

  let sx = 0;
  lb?.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
  lb?.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 45) step(dx < 0 ? 1 : -1);
  }, { passive: true });
})();
