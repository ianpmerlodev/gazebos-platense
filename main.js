// ===== CONFIGURACIÓN =====
// Tu número de WhatsApp con código de país, sin + ni espacios.
const WHATSAPP = "5492215236489";
const MENSAJE = "¡Hola Gazebos Platense! Quiero consultar por el alquiler de un gazebo 3x3.";

(() => {
  "use strict";
  const d = document;
  const root = d.documentElement;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FINE = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hasGSAP = !!(window.gsap && window.ScrollTrigger);
  const safe = (fn) => { try { fn(); } catch (e) { console.warn("[gazebos]", e); } };

  /* ---------- Links de WhatsApp ---------- */
  const waUrl = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(MENSAJE)}`;
  $$("[data-wa]").forEach((a) => { a.href = waUrl; a.target = "_blank"; a.rel = "noopener"; });
  $("#year").textContent = new Date().getFullYear();

  /* ---------- Sin GSAP o con movimiento reducido: todo visible y quieto ---------- */
  const loader = $(".loader");
  if (!hasGSAP || RM) {
    root.classList.remove("js");
    loader.classList.add("is-done");
    if (!RM) root.classList.add("no-js-marquee");
  } else {
    gsap.registerPlugin(ScrollTrigger);
    if (window.SplitText) gsap.registerPlugin(SplitText);
    ScrollTrigger.config({ ignoreMobileResize: true });
  }
  const anim = hasGSAP && !RM;

  /* ---------- Scroll suave (Lenis) ---------- */
  let lenis = null;
  if (anim && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* ---------- Menú móvil ---------- */
  const burger = $("#burger");
  const nav = $("#nav");
  const setMenu = (open) => {
    nav.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    if (lenis) open ? lenis.stop() : lenis.start();
    else d.body.style.overflow = open ? "hidden" : "";
    if (open && anim) {
      gsap.fromTo("#nav > a", { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.06, duration: 0.9, ease: "expo.out", delay: 0.2 });
    }
  };
  burger.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  d.addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); burger.focus(); } });

  /* ---------- Anclas internas ---------- */
  d.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.hasAttribute("data-wa")) return;
    const hash = a.getAttribute("href");
    const el = hash.length > 1 && d.querySelector(hash);
    if (!el) return;
    e.preventDefault();
    const wasOpen = nav.classList.contains("open");
    if (wasOpen) setMenu(false);
    setTimeout(() => {
      if (lenis) lenis.scrollTo(el, { offset: el.id === "inicio" ? 0 : -60, duration: 1.4 });
      else el.scrollIntoView({ behavior: RM ? "auto" : "smooth" });
      history.replaceState(null, "", hash);
      if (a.classList.contains("skip")) el.focus({ preventScroll: true });
    }, wasOpen ? 300 : 0);
  });

  /* ---------- Header: fondo, ocultar al bajar y barra de progreso ---------- */
  safe(() => {
    const header = $(".header");
    const bar = $(".progress span");
    let lastY = window.scrollY;
    const update = (y) => {
      const vh = window.innerHeight;
      header.classList.toggle("is-solid", y > 40);
      if (y > lastY + 4 && y > vh * 0.9 && !nav.classList.contains("open")) header.classList.add("is-hidden");
      else if (y < lastY - 4 || y < vh * 0.5) header.classList.remove("is-hidden");
      lastY = y;
      const max = root.scrollHeight - vh;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
    };
    if (lenis) lenis.on("scroll", ({ scroll }) => update(scroll));
    else window.addEventListener("scroll", () => update(window.scrollY), { passive: true });
    update(window.scrollY);
  });

  /* ---------- Preguntas frecuentes con apertura suave ---------- */
  safe(() => {
    $$(".faq details").forEach((det) => {
      const sum = $("summary", det);
      const body = $(".faq__a", det);
      sum.addEventListener("click", (e) => {
        if (!anim) return;
        e.preventDefault();
        if (det.open) {
          gsap.to(body, { height: 0, duration: 0.45, ease: "power3.inOut", onComplete: () => { det.open = false; gsap.set(body, { clearProps: "height" }); ScrollTrigger.refresh(); } });
        } else {
          det.open = true;
          gsap.fromTo(body, { height: 0 }, { height: "auto", duration: 0.55, ease: "expo.out", onComplete: () => ScrollTrigger.refresh() });
          gsap.fromTo($("p", body), { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "expo.out", delay: 0.08 });
        }
      });
    });
  });

  /* ---------- Visor de fotos ---------- */
  safe(() => {
    const box = $("#lightbox");
    const img = $("img", box);
    $$("button.shot").forEach((b) => b.addEventListener("click", () => {
      img.src = b.dataset.full;
      img.alt = $("img", b).alt;
      box.showModal();
      lenis && lenis.stop();
    }));
    box.addEventListener("click", (e) => { if (e.target === box || e.target.closest(".lightbox__close")) box.close(); });
    box.addEventListener("close", () => lenis && lenis.start());
  });

  /* ---------- Videos: se reproducen solo cuando están en pantalla ---------- */
  safe(() => {
    const vids = $$("video[data-autoplay]");
    if (RM) { vids.forEach((v) => { v.controls = true; v.preload = "metadata"; }); return; }
    const io = new IntersectionObserver((ens) => ens.forEach((en) => {
      const v = en.target;
      if (en.isIntersecting) { const p = v.play(); if (p) p.catch(() => { v.controls = true; }); }
      else v.pause();
    }), { threshold: 0.25 });
    vids.forEach((v) => io.observe(v));
  });

  if (!anim) return;

  /* ---------- Cinta que acelera e inclina con el scroll ---------- */
  safe(() => {
    const track = $("[data-marquee]");
    const group = track.firstElementChild;
    // se duplica el grupo para que la cinta sea continua
    for (let i = 0; i < 3; i++) track.appendChild(group.cloneNode(true));
    let w = group.getBoundingClientRect().width;
    const measure = () => { w = group.getBoundingClientRect().width; };
    window.addEventListener("resize", measure);
    d.fonts && d.fonts.ready.then(measure);
    let x = 0, boost = 0, dir = 1, visible = true;
    ScrollTrigger.create({ trigger: ".marquee", start: "top bottom", end: "bottom top", onToggle: (s) => { visible = s.isActive; } });
    if (lenis) lenis.on("scroll", ({ velocity }) => {
      if (Math.abs(velocity) > 0.3) dir = velocity > 0 ? 1 : -1;
      boost = Math.min(Math.max(boost, Math.abs(velocity) * 1.2), 50);
    });
    gsap.ticker.add((t, dt) => {
      boost *= 0.92;
      if (!visible || !w) return;
      x -= 80 * (1 + boost / 6) * (dt / 1000) * dir;
      if (x <= -w) x += w;
      if (x > 0) x -= w;
      track.style.transform = `translate3d(${x.toFixed(2)}px,0,0) skewX(${(-boost * 0.25 * dir).toFixed(2)}deg)`;
    });
    gsap.from(".marquee span", { yPercent: 100, opacity: 0, duration: 1.1, stagger: 0.04, ease: "expo.out", scrollTrigger: { trigger: ".marquee", start: "top 95%", once: true } });
  });

  /* ---------- Entrada del hero ---------- */
  const heroIn = () => {
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.fromTo(".hero__bg", { scale: 1.25 }, { scale: 1, duration: 2.2 }, 0)
      .set(".hero__copy, .hero__feats", { visibility: "visible" }, 0)
      .from(".hero__title .line > span", { yPercent: 115, rotate: 3, duration: 1.3, stagger: 0.1 }, 0.15)
      .from(".hero__kicker", { y: 20, opacity: 0, duration: 1 }, 0.35)
      .from(".hero__lead", { y: 30, opacity: 0, duration: 1.1 }, 0.5)
      .from(".hero__btns .btn", { y: 30, opacity: 0, duration: 1, stagger: 0.08 }, 0.6)
      .from(".hero__feats li", { x: 60, opacity: 0, duration: 1.1, stagger: 0.1 }, 0.55)
      .from(".header", { yPercent: -100, duration: 1, clearProps: "transform" }, 0.4)
      .from(".hero__scroll", { opacity: 0, y: -10, duration: 1 }, 1);
    return tl;
  };

  /* ---------- Pantalla de carga ---------- */
  safe(() => {
    let seen = false;
    try { seen = !!sessionStorage.getItem("gp-intro"); sessionStorage.setItem("gp-intro", "1"); } catch (e) {}
    if (seen) { loader.classList.add("is-done"); heroIn(); return; }
    lenis && lenis.stop();
    const path = $(".loader__roof path");
    const len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    gsap.timeline({ defaults: { ease: "expo.out" } })
      .to(path, { strokeDashoffset: 0, duration: 1, ease: "power2.inOut" })
      .to(path, { fill: "#fff", duration: 0.3 }, 0.85)
      .from(".loader__name span", { yPercent: 110, duration: 0.9 }, 0.45)
      .from(".loader__sub span", { yPercent: 110, duration: 0.9 }, 0.6)
      .to(".loader__mark", { y: -30, opacity: 0, duration: 0.6, ease: "power3.in" }, 1.6)
      .to(loader, { clipPath: "inset(0 0 100% 0)", duration: 0.9, ease: "expo.inOut" }, 1.9)
      .add(() => { heroIn(); }, 2.1)
      .add(() => { loader.classList.add("is-done"); lenis && lenis.start(); });
  });

  /* ---------- Parallax del hero ---------- */
  gsap.timeline({ scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } })
    .to(".hero__media", { yPercent: 22, ease: "none" }, 0)
    .to(".hero__in, .hero__scroll", { y: -90, opacity: 0, ease: "none" }, 0);

  /* ---------- Títulos que aparecen línea por línea ---------- */
  safe(() => {
    $$("[data-split]").forEach((el) => {
      if (!window.SplitText) return;
      SplitText.create(el, {
        type: "lines", mask: "lines", linesClass: "split-line", autoSplit: true,
        onSplit: (self) => gsap.from(self.lines, {
          yPercent: 110, duration: 1.2, stagger: 0.1, ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        }),
      });
    });
  });

  /* ---------- Revelados generales ---------- */
  gsap.set("[data-reveal]", { y: 40, opacity: 0 });
  ScrollTrigger.batch("[data-reveal]", {
    start: "top 90%", once: true,
    onEnter: (els) => gsap.to(els, { y: 0, opacity: 1, duration: 1.1, stagger: 0.08, ease: "expo.out" }),
  });

  /* ---------- Fotos que se destapan ---------- */
  $$("[data-clip]").forEach((fig) => {
    gsap.timeline({ scrollTrigger: { trigger: fig, start: "top 85%", once: true } })
      .fromTo(fig, { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 1.4, ease: "expo.inOut" })
      .from($("img", fig), { scale: 1.35, duration: 1.8, ease: "expo.out" }, 0.1);
  });

  /* ---------- Ideal para ---------- */
  gsap.from(".ideal__list li", { x: -40, opacity: 0, duration: 0.9, stagger: 0.08, ease: "expo.out", scrollTrigger: { trigger: ".ideal", start: "top 80%", once: true } });

  /* ---------- Cómo funciona ---------- */
  gsap.from(".step", { y: 60, opacity: 0, duration: 1.2, stagger: 0.14, ease: "expo.out", scrollTrigger: { trigger: ".steps__list", start: "top 85%", once: true } });

  /* ---------- Galería ---------- */
  gsap.from(".shot", {
    clipPath: "inset(0 0 100% 0)", duration: 1.3, stagger: 0.1, ease: "expo.inOut",
    scrollTrigger: { trigger: ".gallery__grid", start: "top 85%", once: true },
    onComplete() { gsap.set(".shot", { clearProps: "clipPath" }); },
  });
  ScrollTrigger.matchMedia({
    "(min-width: 1025px)": () => {
      gsap.fromTo("[data-drift]", { x: 0 }, { x: () => -(innerWidth * 0.18), ease: "none", scrollTrigger: { trigger: ".gallery", start: "top bottom", end: "bottom top", scrub: true } });
    },
  });

  /* ---------- Cierre ---------- */
  gsap.from(".close .btn--xl", { scale: 0.6, opacity: 0, duration: 1.2, ease: "elastic.out(1,.6)", scrollTrigger: { trigger: ".close", start: "top 70%", once: true } });

  /* ---------- Cursor y botones magnéticos (solo con mouse) ---------- */
  if (FINE) safe(() => {
    root.classList.add("has-cursor");
    const c = $(".cursor");
    const dot = $(".cursor__dot");
    const ring = $(".cursor__ring");
    const label = $(".cursor__label");
    const dx = gsap.quickTo(dot, "x", { duration: 0.15, ease: "power3" });
    const dy = gsap.quickTo(dot, "y", { duration: 0.15, ease: "power3" });
    const rx = gsap.quickTo(ring, "x", { duration: 0.5, ease: "power3" });
    const ry = gsap.quickTo(ring, "y", { duration: 0.5, ease: "power3" });
    window.addEventListener("pointermove", (e) => {
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
      const lab = e.target.closest("[data-cursor]");
      c.classList.toggle("is-label", !!lab);
      if (lab) label.textContent = lab.dataset.cursor;
      c.classList.toggle("is-link", !lab && !!e.target.closest("a, button, summary"));
    }, { passive: true });
    d.addEventListener("pointerleave", () => c.classList.add("is-hidden"));
    d.addEventListener("pointerenter", () => c.classList.remove("is-hidden"));

    $$("[data-magnetic]").forEach((el) => {
      const mx = gsap.quickTo(el, "x", { duration: 0.6, ease: "elastic.out(1,.5)" });
      const my = gsap.quickTo(el, "y", { duration: 0.6, ease: "elastic.out(1,.5)" });
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        mx((e.clientX - r.left - r.width / 2) * 0.3);
        my((e.clientY - r.top - r.height / 2) * 0.4);
      });
      el.addEventListener("pointerleave", () => { mx(0); my(0); });
    });
  });

  window.addEventListener("load", () => ScrollTrigger.refresh());
})();
