document.addEventListener("DOMContentLoaded", () => {
  // 1. GSAP ScrollTrigger + Lenis Smooth Scroll
  const hasGSAP = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  const hasLenis = typeof window.Lenis !== "undefined";

  let lenis = null;
  if (hasLenis) {
    lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });

    if (hasGSAP) {
      gsap.registerPlugin(ScrollTrigger);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }
  } else if (hasGSAP) {
    gsap.registerPlugin(ScrollTrigger);
  }

  // Smooth anchor navigation
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const target = document.querySelector(link.getAttribute("href"));
      if (target) {
        e.preventDefault();
        if (lenis) lenis.scrollTo(target, { offset: -28 });
        else target.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  document.getElementById("scroll-top-btn")?.addEventListener("click", () => {
    if (lenis) lenis.scrollTo(0, { duration: 1.25 });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // 2. Scroll progress bar
  const progressFill = document.getElementById("progress-fill");
  const progressPct = document.getElementById("progress-pct");

  function updateProgress() {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
    if (progressFill) progressFill.style.width = `${pct.toFixed(1)}%`;
    if (progressPct) progressPct.textContent = `${Math.round(pct)}%`;
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  // 3. Reversible GSAP ScrollTrigger Animations
  //    Scroll DOWN -> images & doodles fly in
  //    Scroll UP   -> they smoothly slide back out!
  if (hasGSAP) {
    // Hero underline strokes
    document.querySelectorAll(".hero-underline .draw-stroke").forEach((path, i) => {
      const length = path.getTotalLength();
      gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
      gsap.to(path, {
        strokeDashoffset: 0,
        duration: 1.1,
        delay: 0.3 + i * 0.22,
        ease: "power2.out",
      });
    });

    gsap.from(".hero-card", {
      y: 40,
      opacity: 0,
      rotation: -2.5,
      duration: 0.95,
      ease: "back.out(1.25)",
    });

    gsap.from(".hero-float", {
      scale: 0,
      opacity: 0,
      duration: 0.75,
      stagger: 0.12,
      delay: 0.2,
      ease: "back.out(1.7)",
    });

    // Hero parallax scrub (reverses naturally when scrolling back up)
    document.querySelectorAll(".hero-float").forEach((el) => {
      const speed = parseFloat(el.dataset.speed || "0.2");
      gsap.to(el, {
        y: () => -window.innerHeight * speed,
        rotation: "+=16",
        ease: "none",
        scrollTrigger: {
          trigger: ".hero-section",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    });

    // Continuous vertical timeline path draws down AND un-draws going up
    const timelinePath = document.getElementById("timeline-path");
    if (timelinePath) {
      const pathLen = timelinePath.getTotalLength();
      gsap.set(timelinePath, {
        strokeDasharray: pathLen,
        strokeDashoffset: pathLen,
      });
      gsap.to(timelinePath, {
        strokeDashoffset: 0,
        ease: "none",
        scrollTrigger: {
          trigger: ".scrapbook-page",
          start: "top top",
          end: "bottom bottom",
          scrub: 0.45,
        },
      });
    }

    // Chapter headers + reversible highlighter sweep
    document.querySelectorAll(".reveal-fade").forEach((el) => {
      gsap.fromTo(
        el,
        { y: 42, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            end: "top 35%",
            toggleActions: "play reverse play reverse",
            onEnter: () => el.querySelectorAll(".highlighter").forEach((hl) => hl.classList.add("in-view")),
            onEnterBack: () => el.querySelectorAll(".highlighter").forEach((hl) => hl.classList.add("in-view")),
            onLeaveBack: () => el.querySelectorAll(".highlighter").forEach((hl) => hl.classList.remove("in-view")),
          },
        }
      );
    });

    // Polaroids: scrub-synced reversible entrance/exit!
    // Down = fly & settle in; Up = fly back out smoothly!
    document.querySelectorAll(".reveal-polaroid").forEach((card) => {
      const isLeft = card.dataset.dir === "left";
      const targetTilt = parseFloat(card.dataset.tilt || (isLeft ? "-3" : "3"));

      gsap.fromTo(
        card,
        {
          x: isLeft ? -110 : 110,
          y: 80,
          opacity: 0,
          rotation: isLeft ? -16 : 16,
          scale: 0.86,
        },
        {
          x: 0,
          y: 0,
          opacity: 1,
          rotation: targetTilt,
          scale: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: card,
            start: "top 95%",
            end: "top 48%",
            scrub: 0.8,
          },
        }
      );
    });

    // Sticky notes, quote slips & ticket stubs (scrub-linked reversible)
    document.querySelectorAll(".reveal-pop").forEach((el) => {
      const isLeft = el.dataset.dir === "left";
      gsap.fromTo(
        el,
        {
          x: isLeft ? -70 : 70,
          y: 60,
          opacity: 0,
          scale: 0.78,
          rotation: isLeft ? -10 : 10,
        },
        {
          x: 0,
          y: 0,
          opacity: 1,
          scale: 1,
          rotation: isLeft ? -2.2 : 2.2,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 94%",
            end: "top 52%",
            scrub: 0.75,
          },
        }
      );
    });

    // Stickers pop & spin reversibly with scroll
    document.querySelectorAll(".reveal-sticker").forEach((el) => {
      gsap.fromTo(
        el,
        { scale: 0, opacity: 0, rotation: -45 },
        {
          scale: 1,
          opacity: 1,
          rotation: 0,
          ease: "back.out(1.6)",
          scrollTrigger: {
            trigger: el,
            start: "top 95%",
            end: "top 60%",
            scrub: 0.7,
          },
        }
      );
    });

    // Curved arrow draws & undraws with scroll
    document.querySelectorAll(".reveal-draw path").forEach((path) => {
      const len = path.getTotalLength();
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      gsap.to(path, {
        strokeDashoffset: 0,
        ease: "none",
        scrollTrigger: {
          trigger: path,
          start: "top 92%",
          end: "top 55%",
          scrub: 0.6,
        },
      });
    });

    // Photo Wall cards — reversible staggered ScrollTrigger pop
    document.querySelectorAll(".reveal-wall").forEach((card, i) => {
      const fromX = i % 2 === 0 ? -36 : 36;
      gsap.fromTo(
        card,
        {
          y: 70,
          x: fromX,
          opacity: 0,
          scale: 0.84,
        },
        {
          y: 0,
          x: 0,
          opacity: 1,
          scale: 1,
          duration: 0.55,
          ease: "back.out(1.25)",
          scrollTrigger: {
            trigger: card,
            start: "top 94%",
            end: "bottom 6%",
            toggleActions: "play reverse play reverse",
          },
        }
      );
    });

    // Right-side Chapter Jump nav active indicator
    const navTabs = document.querySelectorAll(".nav-tab");
    navTabs.forEach((tab) => {
      const secId = tab.dataset.section;
      const section = document.getElementById(secId);
      if (!section) return;
      ScrollTrigger.create({
        trigger: section,
        start: "top 50%",
        end: "bottom 50%",
        onEnter: () => setActiveTab(secId),
        onEnterBack: () => setActiveTab(secId),
      });
    });

    function setActiveTab(id) {
      navTabs.forEach((t) => t.classList.toggle("active", t.dataset.section === id));
    }
  } else {
    document.querySelectorAll(".highlighter").forEach((hl) => hl.classList.add("in-view"));
  }

  // 4. 3D Subtle Mouse Tilt on Polaroids
  document.querySelectorAll(".polaroid-3d").forEach((box) => {
    box.addEventListener("mousemove", (e) => {
      const wrap = box.closest(".polaroid-wrap");
      if (wrap?.classList.contains("is-flipped")) return;
      const rect = box.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      box.style.transform = `perspective(1000px) rotateY(${x * 9}deg) rotateX(${-y * 9}deg)`;
    });
    box.addEventListener("mouseleave", () => {
      box.style.transform = "";
    });
  });

  // 5. Flip Polaroid Buttons (Front <-> Secret Note Back)
  document.querySelectorAll(".flip-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const wrap = btn.closest(".polaroid-wrap");
      wrap?.classList.toggle("is-flipped");
    });
  });

  // 6. Fallback SVG art if any photo is missing
  const fallbackGradients = [
    ["#ffe5b4", "#ffb5a7", "Morning Coffee"],
    ["#ffd6a5", "#ff9ebb", "Golden Hour"],
    ["#caffbf", "#9bf6ff", "Road Trip"],
    ["#bdb2ff", "#ffc6ff", "Cozy Nights"],
    ["#ffe6a7", "#ffadad", "Evening Chai"],
    ["#a8dadc", "#ffd6a5", "Sunset Beach"],
    ["#ffc6ff", "#ffd93d", "Celebration"],
    ["#caffbf", "#a0c4ff", "Journal & Music"],
  ];

  function makeFallbackDataUri(idx) {
    if (idx === "aditya") {
      const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 1000'>
        <defs><linearGradient id='ga' x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0%' stop-color='#d6ecff'/><stop offset='100%' stop-color='#ffe066'/>
        </linearGradient></defs>
        <rect width='800' height='1000' fill='url(#ga)'/>
        <circle cx='400' cy='400' r='115' fill='rgba(255,255,255,0.62)' stroke='#252932' stroke-width='6' stroke-dasharray='18 12'/>
        <text x='400' y='422' text-anchor='middle' font-size='84'>📸</text>
        <text x='400' y='590' text-anchor='middle' font-family='cursive, sans-serif' font-size='64' font-weight='bold' fill='#252932'>Aditya</text>
        <text x='400' y='655' text-anchor='middle' font-family='sans-serif' font-size='30' fill='#333'>Photo coming soon!</text>
        <text x='400' y='705' text-anchor='middle' font-family='sans-serif' font-size='24' fill='#555'>Click Add Photo or drop it here</text>
      </svg>`;
      return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
    }
    const [c1, c2, label] = fallbackGradients[(parseInt(idx || "1", 10) - 1) % fallbackGradients.length];
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 600'>
      <defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
        <stop offset='0%' stop-color='${c1}'/><stop offset='100%' stop-color='${c2}'/>
      </linearGradient></defs>
      <rect width='800' height='600' fill='url(#g)'/>
      <circle cx='400' cy='250' r='82' fill='rgba(255,255,255,0.45)' stroke='#252932' stroke-width='5' stroke-dasharray='14 10'/>
      <text x='400' y='265' text-anchor='middle' font-size='56' fill='#252932'>📷</text>
      <text x='400' y='380' text-anchor='middle' font-family='sans-serif' font-size='34' font-weight='bold' fill='#252932'>${label}</text>
      <text x='400' y='425' text-anchor='middle' font-family='sans-serif' font-size='22' fill='#333'>Click Swap or drop your photo here</text>
    </svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  document.querySelectorAll(".memory-img").forEach((img) => {
    img.addEventListener("error", () => {
      if (!img.dataset.fellBack) {
        img.dataset.fellBack = "1";
        img.src = makeFallbackDataUri(img.dataset.fallback || "1");
      }
    });
  });

  // 7. Photo Wall Controls (Filter, View Mode, Shuffle)
  const wallGrid = document.getElementById("wall-grid");
  const filterBtns = document.querySelectorAll(".filter-tabs .pill-btn");
  const viewBtns = document.querySelectorAll(".view-toggle .pill-btn");
  const shuffleBtn = document.getElementById("shuffle-wall");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const filter = btn.dataset.filter;
      document.querySelectorAll(".wall-card").forEach((card) => {
        const cats = (card.dataset.cat || "").split(" ");
        const show = filter === "all" || cats.includes(filter);
        card.classList.toggle("hidden-card", !show);
        if (show && hasGSAP) {
          gsap.fromTo(
            card,
            { opacity: 0, scale: 0.88, y: 18 },
            { opacity: 1, scale: 1, x: 0, y: 0, duration: 0.38, ease: "back.out(1.4)", overwrite: "auto" }
          );
        }
      });
      if (hasGSAP) ScrollTrigger.refresh();
    });
  });

  viewBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      viewBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      wallGrid.classList.remove("view-scattered", "view-grid", "view-strip");
      wallGrid.classList.add(`view-${btn.dataset.view}`);
      if (hasGSAP) {
        document.querySelectorAll(".wall-card:not(.hidden-card)").forEach((card) => {
          gsap.to(card, { opacity: 1, scale: 1, x: 0, y: 0, duration: 0.3, overwrite: "auto" });
        });
        ScrollTrigger.refresh();
      }
    });
  });

  shuffleBtn?.addEventListener("click", () => {
    const cards = Array.from(wallGrid.children);
    for (let i = cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      wallGrid.appendChild(cards[j]);
    }
    document.querySelectorAll(".wall-card").forEach((card) => {
      const tilt = (Math.random() * 10 - 5).toFixed(1);
      card.style.setProperty("--wtilt", `${tilt}deg`);
      if (hasGSAP) {
        gsap.fromTo(card, { scale: 0.9 }, { scale: 1, duration: 0.35, ease: "back.out(1.6)" });
      }
    });
  });

  // 8. Polaroid Lightbox Modal (Zoom + Film Filters)
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lb-img");
  const lbTitle = document.getElementById("lb-title");
  const lbDate = document.getElementById("lb-date");
  const lbClose = document.getElementById("lightbox-close");
  const lbX = document.getElementById("lb-x");
  const lbToneBtns = document.querySelectorAll(".lb-filters .pill-btn");

  function openLightbox(img) {
    lbImg.src = img.src;
    lbImg.className = "";
    lbTitle.textContent = img.dataset.title || "2026 Memory";
    lbDate.textContent = img.dataset.date || "2026";
    lbToneBtns.forEach((b) => b.classList.toggle("active", b.dataset.tone === "none"));
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
  }

  function closeLightbox() {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
  }

  document.addEventListener("click", (e) => {
    const img = e.target.closest(".memory-img.zoomable");
    if (img) openLightbox(img);
  });

  lbClose?.addEventListener("click", closeLightbox);
  lbX?.addEventListener("click", closeLightbox);
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });

  lbToneBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      lbToneBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const tone = btn.dataset.tone;
      lbImg.className = tone === "none" ? "" : `tone-${tone}`;
    });
  });

  // 9. Swap Photo & Drag-and-Drop on Polaroids and Gallery Cards
  function bindPolaroidUpload(container) {
    const input = container.querySelector(".photo-input");
    const img = container.querySelector(".memory-img");
    const zone = container.querySelector(".drop-zone");
    if (!img || !zone) return;

    const loadFile = (file) => {
      if (!file || !file.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    };

    input?.addEventListener("change", (e) => loadFile(e.target.files?.[0]));
    zone.addEventListener("dragover", (e) => {
      e.preventDefault();
      zone.classList.add("dragover");
    });
    zone.addEventListener("dragleave", () => zone.classList.remove("dragover"));
    zone.addEventListener("drop", (e) => {
      e.preventDefault();
      zone.classList.remove("dragover");
      loadFile(e.dataTransfer?.files?.[0]);
    });
  }

  document.querySelectorAll(".polaroid-front, .shourya-grid .polaroid, .wall-card").forEach(bindPolaroidUpload);

  // Auto-pause any other playing video + auto-pause when scrolled out of view
  const videoObserver = "IntersectionObserver" in window
    ? new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const vid = entry.target;
            if (!entry.isIntersecting && !vid.paused) {
              vid.pause();
            }
          });
        },
        { threshold: 0.25 }
      )
    : null;

  function attachVideoBehavior(video) {
    if (!video || video.dataset.behaviorBound) return;
    video.dataset.behaviorBound = "1";
    video.addEventListener("play", () => {
      document.querySelectorAll(".memory-video").forEach((other) => {
        if (other !== video && !other.paused) {
          other.pause();
        }
      });
    });
    videoObserver?.observe(video);
  }

  document.querySelectorAll(".memory-video").forEach(attachVideoBehavior);

  // Video Upload / Drag-and-Drop Boxes
  function bindVideoBox(card) {
    const input = card.querySelector(".video-input");
    const video = card.querySelector(".memory-video");
    const placeholder = card.querySelector(".video-placeholder");
    const zone = card.querySelector(".drop-video-zone");
    if (!video || !zone) return;

    attachVideoBehavior(video);

    const loadVideo = (file) => {
      if (!file || !file.type.startsWith("video/")) return;
      const url = URL.createObjectURL(file);
      video.src = url;
      video.hidden = false;
      if (placeholder) placeholder.style.display = "none";
      video.play().catch(() => {});
    };

    // Auto-match container aspect ratio to video's natural dimensions (zero crop!)
    video.addEventListener("loadedmetadata", () => {
      if (video.videoWidth && video.videoHeight) {
        zone.style.aspectRatio = `${video.videoWidth} / ${video.videoHeight}`;
      }
    });

    input?.addEventListener("change", (e) => loadVideo(e.target.files?.[0]));
    zone.addEventListener("dragover", (e) => {
      e.preventDefault();
      zone.classList.add("dragover");
    });
    zone.addEventListener("dragleave", () => zone.classList.remove("dragover"));
    zone.addEventListener("drop", (e) => {
      e.preventDefault();
      zone.classList.remove("dragover");
      loadVideo(e.dataTransfer?.files?.[0]);
    });
  }

  document.querySelectorAll(".video-tv-card").forEach(bindVideoBox);

  const addExtraVideo = document.getElementById("add-extra-video");
  const videoGrid = document.querySelector(".video-grid");
  addExtraVideo?.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith("video/") || !videoGrid) return;
    const count = videoGrid.querySelectorAll(".video-tv-card").length + 1;
    const card = document.createElement("div");
    card.className = "video-tv-card";
    card.innerHTML = `
      <div class="washi-tape tape-yellow tape-center mini-tape"></div>
      <div class="tv-screen drop-video-zone">
        <video class="memory-video" controls playsinline src="${URL.createObjectURL(file)}"></video>
      </div>
      <div class="tv-meta" contenteditable="true" spellcheck="false">
        <span class="tv-badge">CLIP ${String(count).padStart(2, "0")}</span>
        ${file.name.replace(/\.[^/.]+$/, "")}
      </div>
    `;
    videoGrid.appendChild(card);
    bindVideoBox(card);
    if (hasGSAP) {
      gsap.from(card, { scale: 0.75, opacity: 0, duration: 0.5, ease: "back.out(1.6)" });
      ScrollTrigger.refresh();
    }
    e.target.value = "";
  });

  // Add brand-new polaroid slot
  const addInput = document.getElementById("add-polaroid-input");
  const customGrid = document.getElementById("custom-polaroids");
  addInput?.addEventListener("change", (e) => {
    Array.from(e.target.files || []).forEach((file) => {
      if (!file.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const fig = document.createElement("figure");
        const tilt = (Math.random() * 6 - 3).toFixed(1);
        fig.className = "polaroid";
        fig.style.transform = `rotate(${tilt}deg)`;
        fig.innerHTML = `
          <div class="washi-tape tape-yellow tape-center"></div>
          <div class="polaroid-frame drop-zone">
            <img src="${ev.target.result}" alt="New 2026 memory" class="memory-img zoomable" data-title="My new 2026 memory ✦" data-date="${new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}" />
            <label class="swap-photo-btn">📷 Swap<input type="file" accept="image/*" class="photo-input" /></label>
          </div>
          <figcaption class="polaroid-caption" contenteditable="true" spellcheck="false">
            My new 2026 memory ✦
            <span class="caption-date">${new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</span>
          </figcaption>
          <button type="button" class="heart-pin">♡ <span>1</span></button>
        `;
        customGrid.appendChild(fig);
        bindPolaroidUpload(fig);
        bindHeartPin(fig.querySelector(".heart-pin"));
        if (hasGSAP) {
          gsap.from(fig, { scale: 0.7, opacity: 0, rotation: tilt * 3, duration: 0.6, ease: "back.out(1.6)" });
          ScrollTrigger.refresh();
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  });

  // 10. Heart like buttons
  function bindHeartPin(btn) {
    if (!btn) return;
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const countEl = btn.querySelector("span");
      let count = parseInt(countEl.textContent || "0", 10);
      const isLiked = btn.classList.toggle("liked");
      btn.childNodes[0].textContent = isLiked ? "♥ " : "♡ ";
      countEl.textContent = String(isLiked ? count + 1 : Math.max(0, count - 1));
    });
  }
  document.querySelectorAll(".heart-pin").forEach(bindHeartPin);

  // Clickable stamp pop
  document.querySelectorAll(".clickable-stamp").forEach((stamp) => {
    stamp.addEventListener("click", () => {
      stamp.classList.remove("stamped");
      void stamp.offsetWidth;
      stamp.classList.add("stamped");
    });
  });

  // 11. Hold & Drag Stickers (Mouse + Touch — uses CSS `translate` so GSAP scroll never resets position!)
  function makeDraggable(el) {
    let dragging = false;
    let moved = false;
    let startX = 0, startY = 0, originX = 0, originY = 0;

    el.setAttribute("data-lenis-prevent", "");
    el.style.touchAction = "none";
    el.style.userSelect = "none";

    // Prevent native ghost-image dragging on browsers
    el.addEventListener("dragstart", (e) => e.preventDefault());

    el.addEventListener("pointerdown", (e) => {
      if (e.button !== undefined && e.button !== 0 && e.pointerType === "mouse") return;
      dragging = true;
      moved = false;
      el.setPointerCapture?.(e.pointerId);
      startX = e.clientX;
      startY = e.clientY;
      originX = parseFloat(el.dataset.tx || "0");
      originY = parseFloat(el.dataset.ty || "0");
      el.classList.add("is-dragging");
      el.style.zIndex = "95";
      e.stopPropagation();
      if (navigator.vibrate) navigator.vibrate(10);
    });

    el.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved = true;
      const nx = originX + dx;
      const ny = originY + dy;
      el.dataset.tx = String(nx);
      el.dataset.ty = String(ny);
      // Individual CSS `translate` keeps drag offset 100% separate from GSAP `transform` (rotate/scale)!
      el.style.translate = `${nx}px ${ny}px`;
      e.stopPropagation();
    });

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      el.dataset.justDragged = moved ? "1" : "0";
      el.classList.remove("is-dragging");
      el.style.zIndex = "";
      if (moved) {
        setTimeout(() => { el.dataset.justDragged = "0"; }, 80);
      }
    };

    el.addEventListener("pointerup", endDrag);
    el.addEventListener("pointercancel", endDrag);
  }
  document.querySelectorAll(".draggable").forEach(makeDraggable);

  // User's uploaded animated WebP / PNG / JPG stickers (28 unique stickers!)
  const userStickers = [
    { src: "assets/stickers/sticker-1.webp",  kind: "cutout" },
    { src: "assets/stickers/sticker-2.webp",  kind: "cutout" },
    { src: "assets/stickers/sticker-3.png",   kind: "cutout" },
    { src: "assets/stickers/sticker-4.jpg",   kind: "photo" },
    { src: "assets/stickers/sticker-5.webp",  kind: "cutout" },
    { src: "assets/stickers/sticker-6.webp",  kind: "cutout" },
    { src: "assets/stickers/sticker-7.webp",  kind: "cutout" },
    { src: "assets/stickers/sticker-8.png",   kind: "photo" },
    { src: "assets/stickers/sticker-9.webp",  kind: "cutout" },
    { src: "assets/stickers/sticker-10.png",  kind: "photo" },
    { src: "assets/stickers/sticker-11.png",  kind: "cutout" },
    { src: "assets/stickers/sticker-12.png",  kind: "cutout" },
    { src: "assets/stickers/sticker-13.png",  kind: "cutout" },
    { src: "assets/stickers/sticker-14.png",  kind: "cutout" },
    { src: "assets/stickers/sticker-15.png",  kind: "photo" },
    { src: "assets/stickers/sticker-16.webp", kind: "cutout" },
    { src: "assets/stickers/sticker-17.webp", kind: "cutout" },
    { src: "assets/stickers/sticker-18.webp", kind: "cutout" },
    { src: "assets/stickers/sticker-19.webp", kind: "cutout" },
    { src: "assets/stickers/sticker-20.webp", kind: "cutout" },
    { src: "assets/stickers/sticker-21.webp", kind: "cutout" },
    { src: "assets/stickers/sticker-22.webp", kind: "cutout" },
    { src: "assets/stickers/sticker-23.webp", kind: "cutout" },
    { src: "assets/stickers/sticker-24.webp", kind: "cutout" },
    { src: "assets/stickers/sticker-25.webp", kind: "cutout" },
    { src: "assets/stickers/sticker-26.webp", kind: "cutout" },
    { src: "assets/stickers/sticker-27.webp", kind: "cutout" },
    { src: "assets/stickers/sticker-28.webp", kind: "cutout" },
  ];

  // Dynamically generate 56 safe margin/corner spots spread across the longer page
  const SCATTER_COUNT = 56;
  function buildScatterSpots(count) {
    const spots = [];
    for (let i = 0; i < count; i++) {
      const top = 1.6 + (i / (count - 1)) * 95.2;
      const isLeft = i % 2 === 0;
      const sideOffset = (i % 6 === 0 || i % 6 === 3) ? 0.5 : 2.2;
      const baseSize = 76 + (i % 4) * 9; // varied sizes: 76, 85, 94, 103
      spots.push(isLeft
        ? { top, left: sideOffset, size: baseSize }
        : { top, right: sideOffset, size: baseSize }
      );
    }
    return spots;
  }

  const scatterSpots = buildScatterSpots(SCATTER_COUNT);

  const pageStickersEl = document.getElementById("page-stickers");
  let scatteredTriggers = [];

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function scatterPageStickers() {
    if (!pageStickersEl) return;
    // Kill old scroll triggers for previous sticker nodes
    scatteredTriggers.forEach((st) => st.kill());
    scatteredTriggers = [];
    pageStickersEl.innerHTML = "";

    // Build randomized deck guaranteeing ALL 28 unique stickers appear on the page
    const deck = [];
    while (deck.length < scatterSpots.length) {
      deck.push(...shuffleArray(userStickers));
    }

    scatterSpots.forEach((spot, idx) => {
      const item = deck[idx % deck.length];
      const el = document.createElement("div");
      const jitterTop = (Math.random() * 2.2 - 1.1).toFixed(2);
      const jitterSide = (Math.random() * 4.5).toFixed(2);
      const rot = Math.round(Math.random() * 34 - 17);
      const size = Math.round(spot.size * (0.88 + Math.random() * 0.24));

      el.className = `real-sticker ${item.kind === "photo" ? "photo-sticker" : ""}`;
      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
      el.style.top = `${Math.max(1, spot.top + parseFloat(jitterTop))}%`;
      if (spot.left !== undefined) el.style.left = `${spot.left + parseFloat(jitterSide)}%`;
      if (spot.right !== undefined) el.style.right = `${spot.right + parseFloat(jitterSide)}%`;
      el.style.setProperty("--rot", `${rot}deg`);
      el.style.transform = `rotate(${rot}deg)`;
      el.title = "Drag me or scroll!";
      el.innerHTML = `<img src="${item.src}" alt="2026 meme sticker" />`;

      // Playful click bounce (ignored right after dragging to the side)
      el.addEventListener("click", () => {
        if (el.dataset.justDragged === "1") return;
        if (hasGSAP) {
          gsap.fromTo(el, { scale: 1.24 }, { scale: 1, duration: 0.42, ease: "elastic.out(1, 0.4)" });
        }
      });

      pageStickersEl.appendChild(el);
      makeDraggable(el);

      // Reversible GSAP ScrollTrigger pop + wobble on scroll
      if (hasGSAP) {
        const tween = gsap.fromTo(
          el,
          { scale: 0.25, opacity: 0, rotation: rot + (idx % 2 === 0 ? -38 : 38) },
          {
            scale: 1,
            opacity: 1,
            rotation: rot,
            ease: "back.out(1.7)",
            scrollTrigger: {
              trigger: el,
              start: "top 98%",
              end: "top 68%",
              scrub: 0.65,
            },
          }
        );
        if (tween.scrollTrigger) scatteredTriggers.push(tween.scrollTrigger);
      }
    });

    if (hasGSAP) ScrollTrigger.refresh();
  }

  scatterPageStickers();

  // Re-scatter button in bottom toolbar
  document.getElementById("rescatter-btn")?.addEventListener("click", () => {
    scatterPageStickers();
  });

  // Spawn random user sticker onto the screen (from the bottom toolbar)
  const stickerLayer = document.getElementById("sticker-layer");
  const stampBtn = document.getElementById("stamp-sticker-btn");

  stampBtn?.addEventListener("click", () => {
    const item = userStickers[Math.floor(Math.random() * userStickers.length)];
    const s = document.createElement("div");
    const rot = Math.round(Math.random() * 40 - 20);
    const left = Math.round(14 + Math.random() * 70);
    const top = Math.round(14 + Math.random() * 62);
    s.className = "spawned-sticker real-spawned";
    s.style.left = `${left}vw`;
    s.style.top = `${top}vh`;
    s.style.setProperty("--rot", `${rot}deg`);
    s.style.transform = `rotate(${rot}deg)`;
    s.title = "Drag me anywhere!";
    s.innerHTML = `<img src="${item.src}" alt="Spawned meme sticker" />`;
    stickerLayer.appendChild(s);
    makeDraggable(s);
    if (hasGSAP) {
      gsap.from(s, { scale: 0, rotation: rot - 60, duration: 0.48, ease: "back.out(2)" });
    }
  });

  // 12. Interactive Pencil / Highlighter Doodle Canvas
  const canvas = document.getElementById("doodle-canvas");
  const ctx = canvas.getContext("2d");
  const toggleBtn = document.getElementById("doodle-toggle");
  const heroToggleBtn = document.getElementById("toggle-doodle-hero");
  const clearBtn = document.getElementById("doodle-clear");
  const colorDots = document.querySelectorAll(".color-dot");

  let doodleOn = false;
  let drawing = false;
  let penColor = "#222222";
  let penSize = 3;

  function resizeCanvas() {
    const prev = canvas.toDataURL();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const img = new Image();
    img.onload = () => ctx.drawImage(img, 0, 0, window.innerWidth, window.innerHeight);
    img.src = prev;
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  function setDoodleMode(on) {
    doodleOn = on;
    document.body.classList.toggle("doodle-on", on);
    canvas.classList.toggle("active", on);
    toggleBtn.classList.toggle("active", on);
    toggleBtn.querySelector("span").textContent = on ? "Doodle: ON" : "Doodle: OFF";
    if (heroToggleBtn) {
      heroToggleBtn.textContent = on ? "✎ Drawing ON" : "✎ Pencil";
    }
  }

  toggleBtn?.addEventListener("click", () => setDoodleMode(!doodleOn));
  heroToggleBtn?.addEventListener("click", () => setDoodleMode(!doodleOn));

  colorDots.forEach((dot) => {
    dot.addEventListener("click", () => {
      colorDots.forEach((d) => d.classList.remove("active"));
      dot.classList.add("active");
      penColor = dot.dataset.color;
      penSize = parseFloat(dot.dataset.size || "3");
      if (!doodleOn) setDoodleMode(true);
    });
  });

  clearBtn?.addEventListener("click", () => {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    stickerLayer.innerHTML = "";
  });

  canvas.addEventListener("pointerdown", (e) => {
    if (!doodleOn) return;
    drawing = true;
    ctx.beginPath();
    ctx.moveTo(e.clientX, e.clientY);
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!drawing || !doodleOn) return;
    ctx.strokeStyle = penColor;
    ctx.lineWidth = penSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineTo(e.clientX, e.clientY);
    ctx.stroke();
  });

  window.addEventListener("pointerup", () => {
    drawing = false;
  });

  // =============================================
  // 13. CUSTOM PAPER-CRAFT CURSOR + PAPER TRAIL
  // =============================================
  const paperCursor = document.getElementById("paper-cursor");
  const cursorLabel = document.getElementById("cursor-label");
  const cursorTrail = document.getElementById("cursor-trail");
  let lastCrumb = 0;

  if (paperCursor && window.matchMedia("(pointer: fine)").matches) {
    document.addEventListener("mousemove", (e) => {
      if (doodleOn) {
        paperCursor.classList.remove("visible");
        return;
      }
      paperCursor.classList.add("visible");
      paperCursor.style.transform = `translate(${e.clientX - 5}px, ${e.clientY - 4}px)`;

      // Check hovered element for contextual paper cursor label
      const t = e.target;
      let label = "";
      let isHover = false;
      if (t.closest(".real-sticker, .draggable, .spawned-sticker")) {
        isHover = true;
        label = "DRAG ✦";
      } else if (t.closest(".memory-img.zoomable")) {
        isHover = true;
        label = "ZOOM 🔍";
      } else if (t.closest("button, a, label.swap-photo-btn, .track-chip, .album-slot, .wax-seal")) {
        isHover = true;
        label = t.closest(".wax-seal") ? "OPEN ✉" : t.closest(".album-slot") ? "STAMP!" : "";
      }

      paperCursor.classList.toggle("is-hover", isHover);
      paperCursor.classList.toggle("has-label", Boolean(label));
      if (cursorLabel) cursorLabel.textContent = label;

      // Subtle paper crumb trail while moving
      const now = performance.now();
      if (cursorTrail && now - lastCrumb > 75) {
        lastCrumb = now;
        const crumb = document.createElement("span");
        crumb.className = "paper-crumb";
        crumb.style.left = `${e.clientX + 6}px`;
        crumb.style.top = `${e.clientY + 12}px`;
        crumb.style.setProperty("--dx", `${(Math.random() * 28 - 14).toFixed(0)}px`);
        crumb.style.setProperty("--dy", `${(Math.random() * 22 + 6).toFixed(0)}px`);
        crumb.style.background = ["#fffdf8", "#ffe066", "#ffb3c1", "#b8f2e6"][Math.floor(Math.random() * 4)];
        cursorTrail.appendChild(crumb);
        setTimeout(() => crumb.remove(), 660);
      }
    });

    document.addEventListener("mousedown", () => paperCursor.classList.add("is-down"));
    document.addEventListener("mouseup", () => paperCursor.classList.remove("is-down"));
    document.addEventListener("mouseleave", () => paperCursor.classList.remove("visible"));
  }

  // =============================================
  // 14. SECTION 06: 2026 MIXTAPE CASSETTE PLAYER
  // =============================================
  const tracks = [
    { title: "Midnight Chai Lo-fi", artist: "Rainy Terrace • 03:24", note: 261.63 },
    { title: "Rooftop Golden Hour", artist: "Warm Sunset • 04:02", note: 293.66 },
    { title: "Monsoon Highway Drive", artist: "Open Windows • 03:48", note: 329.63 },
    { title: "Fairy Lights & Polaroids", artist: "Year-End Tape • 02:56", note: 349.23 },
  ];
  let trackIdx = 0;
  let isPlaying = false;
  let audioCtx = null;

  const cassetteBody = document.getElementById("cassette-body");
  const trackTitle = document.getElementById("track-title");
  const trackArtist = document.getElementById("track-artist");
  const playToggle = document.getElementById("play-toggle");
  const trackChips = document.querySelectorAll(".track-chip");

  function playSoftChime(freq) {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.55);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.58);
    } catch (_) { /* ignore audio block */ }
  }

  function setTrack(i) {
    trackIdx = (i + tracks.length) % tracks.length;
    const t = tracks[trackIdx];
    if (trackTitle) trackTitle.textContent = t.title;
    if (trackArtist) trackArtist.textContent = t.artist;
    trackChips.forEach((c, idx) => c.classList.toggle("active", idx === trackIdx));
    if (isPlaying) playSoftChime(t.note);
  }

  playToggle?.addEventListener("click", () => {
    isPlaying = !isPlaying;
    cassetteBody?.classList.toggle("playing", isPlaying);
    playToggle.textContent = isPlaying ? "⏸ Pause" : "▶ Play";
    if (isPlaying) playSoftChime(tracks[trackIdx].note);
  });

  document.getElementById("prev-track")?.addEventListener("click", () => setTrack(trackIdx - 1));
  document.getElementById("next-track")?.addEventListener("click", () => setTrack(trackIdx + 1));
  trackChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      setTrack(parseInt(chip.dataset.track || "0", 10));
      if (!isPlaying) {
        isPlaying = true;
        cassetteBody?.classList.add("playing");
        if (playToggle) playToggle.textContent = "⏸ Pause";
        playSoftChime(tracks[trackIdx].note);
      }
    });
  });

  // =============================================
  // 15. SECTION 07: REVERSIBLE STATS + VIBE METER
  // =============================================
  if (hasGSAP) {
    document.querySelectorAll(".reveal-stat").forEach((card) => {
      const numEl = card.querySelector(".stat-num");
      const target = parseInt(numEl?.dataset.target || "0", 10);
      const obj = { val: 0 };

      gsap.fromTo(
        card,
        { y: 45, opacity: 0, scale: 0.88 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          ease: "back.out(1.4)",
          scrollTrigger: {
            trigger: ".stats-grid",
            start: "top 95%",
            end: "top 60%",
            scrub: 0.5,
          },
        }
      );

      gsap.fromTo(
        obj,
        { val: 0 },
        {
          val: target,
          ease: "power1.out",
          scrollTrigger: {
            trigger: ".stats-grid",
            start: "top 95%",
            end: "top 55%",
            scrub: 0.45,
            onUpdate: () => {
              if (numEl) numEl.textContent = String(Math.round(obj.val));
            },
            onRefresh: (self) => {
              if (numEl) numEl.textContent = String(Math.round(self.progress * target));
            },
          },
        }
      );
    });
  } else {
    document.querySelectorAll(".stat-num").forEach((el) => {
      el.textContent = el.dataset.target || "0";
    });
  }

  const vibeSlider = document.getElementById("vibe-slider");
  const vibeBadge = document.getElementById("vibe-badge");
  const vibeCaption = document.getElementById("vibe-caption");

  vibeSlider?.addEventListener("input", () => {
    const v = parseInt(vibeSlider.value, 10);
    if (v < 30) {
      vibeBadge.textContent = "😌 Cozy & Calm";
      vibeCaption.textContent = "Soft playlists, rainy windows, steaming chai, and slow journal mornings.";
    } else if (v < 70) {
      vibeBadge.textContent = "✨ Balanced Chaos";
      vibeCaption.textContent = "Perfect mix of calm iced-coffee mornings and unhinged midnight meme chats.";
    } else {
      vibeBadge.textContent = "🎉 Pure Chaos!";
      vibeCaption.textContent = "Zero sleep, 48 meme stickers, spontaneous road trips & laughing till your stomach hurts!";
    }
  });

  // =============================================
  // 16. SECTION 08: BUCKET LIST & SEALED ENVELOPE
  // =============================================
  const bucketForm = document.getElementById("bucket-form");
  const bucketInput = document.getElementById("bucket-input");
  const bucketList = document.getElementById("bucket-list");

  function bindDeleteBtn(btn) {
    btn?.addEventListener("click", () => btn.closest("li")?.remove());
  }
  document.querySelectorAll(".del-item").forEach(bindDeleteBtn);

  bucketForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = (bucketInput?.value || "").trim();
    if (!text) return;
    const li = document.createElement("li");
    li.innerHTML = `<label><input type="checkbox" /><span></span></label><button type="button" class="del-item" title="Remove">×</button>`;
    li.querySelector("span").textContent = text;
    bucketList.appendChild(li);
    bindDeleteBtn(li.querySelector(".del-item"));
    bucketInput.value = "";
    if (hasGSAP) {
      gsap.from(li, { x: -25, opacity: 0, duration: 0.35, ease: "back.out(1.6)" });
    }
  });

  const envelope = document.getElementById("secret-envelope");
  document.getElementById("open-seal-btn")?.addEventListener("click", () => {
    envelope?.classList.add("is-open");
    playSoftChime(440);
  });
  document.getElementById("reseal-btn")?.addEventListener("click", () => {
    envelope?.classList.remove("is-open");
  });

  // =============================================
  // 17. SECTION 09: COLLECTIBLE 28-STICKER ALBUM
  // =============================================
  const albumGrid = document.getElementById("sticker-album-grid");

  function spawnStickerAtRandom(item) {
    if (!stickerLayer) return;
    const s = document.createElement("div");
    const rot = Math.round(Math.random() * 40 - 20);
    const left = Math.round(14 + Math.random() * 70);
    const top = Math.round(14 + Math.random() * 62);
    s.className = "spawned-sticker real-spawned";
    s.style.left = `${left}vw`;
    s.style.top = `${top}vh`;
    s.style.setProperty("--rot", `${rot}deg`);
    s.style.transform = `rotate(${rot}deg)`;
    s.title = "Drag me anywhere!";
    s.innerHTML = `<img src="${item.src}" alt="Spawned meme sticker" />`;
    stickerLayer.appendChild(s);
    makeDraggable(s);
    if (hasGSAP) {
      gsap.from(s, { scale: 0, rotation: rot - 60, duration: 0.48, ease: "back.out(2)" });
    }
  }

  if (albumGrid) {
    userStickers.forEach((item, i) => {
      const slot = document.createElement("button");
      slot.type = "button";
      slot.className = "album-slot";
      slot.title = `Sticker #${i + 1} — Click to stamp!`;
      slot.innerHTML = `<img src="${item.src}" alt="Sticker ${i + 1}" /><span class="slot-num">#${String(i + 1).padStart(2, "0")}</span>`;
      slot.addEventListener("click", () => spawnStickerAtRandom(item));
      albumGrid.appendChild(slot);
    });
  }

  document.getElementById("album-party-btn")?.addEventListener("click", () => {
    for (let k = 0; k < 5; k++) {
      const item = userStickers[Math.floor(Math.random() * userStickers.length)];
      setTimeout(() => spawnStickerAtRandom(item), k * 90);
    }
  });
});
