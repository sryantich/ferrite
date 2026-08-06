/* Ferrite — motion layer.
   Contract: ONE orchestrated moment (the unlock), role-varied reveals, dial tracks
   reading progress. transform/opacity only. Reduced motion / no-GSAP → static open. */

(function () {
  const docEl = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const staticView = new URLSearchParams(location.search).has("static");

  // No GSAP (CDN blocked), reduced motion, or ?static print-view → hand the page
  // back to CSS defaults: everything visible, bolt retracted, dial resting open.
  if (!window.gsap || reduce || staticView) {
    docEl.classList.remove("js");
    const deg = document.getElementById("railDeg");
    if (deg) deg.textContent = "OPEN";
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  const EASE = "power3.out"; // family stand-in for cubic-bezier(.22,1,.36,1)

  /* ---------- 1. The unlock (one orchestrated moment, ~1.15s core) ---------- */
  const tl = gsap.timeline({ defaults: { ease: EASE } });

  tl.set("#dialRotor", { rotation: 8 })
    // the combination: three throws, then the settle click
    .to("#dialRotor", { rotation: -130, duration: 0.4, ease: "power2.inOut" })
    .to("#dialRotor", { rotation: 95,  duration: 0.34, ease: "power2.inOut" })
    .to("#dialRotor", { rotation: -18, duration: 0.26, ease: "power2.inOut" })
    .to("#dialRotor", { rotation: 0,   duration: 0.1,  ease: "power4.out" })
    // bolt retracts
    .to("#bolt", { x: () => -(document.querySelector(".bolt-rail").offsetWidth - 51),
                   duration: 0.38, ease: "power3.in" }, "-=0.05")
    // headline stamps in, then supporting matter
    .to(".hero .line > span", { y: 0, yPercent: 0, duration: 0.6, stagger: 0.09,
                                onStart: setLines }, "-=0.1")
    .to(".hero [data-reveal]", { opacity: 1, y: 0, duration: 0.4, stagger: 0.07 }, "-=0.3");

  function setLines() { /* spans animate from CSS translateY(112%) via y tween */ }
  // GSAP animates transforms directly; align starting point with CSS state:
  gsap.set(".hero .line > span", { yPercent: 112 });
  gsap.set(".hero [data-reveal]", { y: 12 });

  /* ---------- 2. Dial tracks reading progress ---------- */
  const railDeg = document.getElementById("railDeg");
  const visits = document.getElementById("visits");
  gsap.to("#dialRotor", {
    rotation: 240,
    ease: "none",
    scrollTrigger: {
      start: 0,
      end: "max",
      scrub: 0.6,
      onUpdate(self) {
        const deg = Math.round(self.progress * 240);
        if (railDeg) railDeg.textContent = String(deg).padStart(3, "0") + "°";
        if (visits) visits.textContent = String(deg);
      }
    }
  });

  /* ---------- 3. Section reveals — one trigger per section, role-varied ------ */
  document.querySelectorAll(".doc-section, .cert").forEach((section) => {
    const line = section.querySelectorAll('[data-reveal="line"]');
    const text = section.querySelectorAll('[data-reveal="text"], [data-reveal="meta"]');
    const rows = section.querySelectorAll('[data-reveal="row"]');
    if (!line.length && !text.length && !rows.length) return;

    const st = gsap.timeline({
      scrollTrigger: { trigger: section, start: "top 80%", once: true },
      defaults: { ease: EASE }
    });
    if (line.length) st.to(line, { opacity: 1, y: 0, duration: 0.45 });
    if (text.length) st.to(text, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08 }, "-=0.2");
    if (rows.length) st.to(rows, { opacity: 1, y: 0, duration: 0.5, stagger: 0.09 }, "-=0.25");
  });

  /* ---------- hygiene ---------- */
  window.addEventListener("load", () => ScrollTrigger.refresh());
})();
