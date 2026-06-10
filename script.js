/* =========================================================
   script.js  —  shared by all pages
     1. Year in the footer
     2. Reveal sections on scroll
     3. Scroll progress bar (top of page)
     4. Header shrinks once you scroll
     5. Subtle parallax on the hero photo
     6. Count-up animation for the stats band
   ========================================================= */

/* respects the visitor's "reduce motion" setting */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---- 1. Year in footer ---- */
const yearSpan = document.getElementById("year");
if (yearSpan) yearSpan.textContent = new Date().getFullYear();

/* ---- 2. Reveal on scroll ---- */
const revealItems = document.querySelectorAll(".reveal");
if (revealItems.length) {
  const revealObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealItems.forEach(function (item) { revealObs.observe(item); });
}

/* ---- 3-5. Scroll-driven effects: progress bar, shrinking header, parallax ---- */
const header = document.querySelector(".site-header");
const heroImg = document.querySelector(".hero-photo img");

// create the progress bar element and add it to the page
const progress = document.createElement("div");
progress.id = "scroll-progress";
document.body.appendChild(progress);

function onScroll() {
  const top = window.scrollY || document.documentElement.scrollTop;

  // progress bar width = how far down the page we are
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = (scrollable > 0 ? (top / scrollable) * 100 : 0) + "%";

  // shrink the header after a little scrolling
  if (header) header.classList.toggle("scrolled", top > 40);

  // gentle parallax: photo drifts a touch slower than the page
  if (heroImg && !reduceMotion) {
    const shift = Math.min(top * 0.05, 40);
    heroImg.style.transform = "translateY(" + shift + "px)";
  }
}
window.addEventListener("scroll", function () { window.requestAnimationFrame(onScroll); }, { passive: true });
onScroll();

/* ---- 6. Count-up stats ---- */
const statNums = document.querySelectorAll(".stat-num");
if (statNums.length) {
  const statObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      statObs.unobserve(el);

      const target = parseFloat(el.dataset.target);
      const decimals = parseInt(el.dataset.decimals || "0", 10);
      const prefix = el.dataset.prefix || "";
      const suffix = el.dataset.suffix || "";

      // if motion is reduced, just show the final number
      if (reduceMotion) {
        el.textContent = prefix + target.toFixed(decimals) + suffix;
        return;
      }

      const duration = 1400;
      const startTime = performance.now();
      function tick(now) {
        const p = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3); // ease-out
        el.textContent = prefix + (target * eased).toFixed(decimals) + suffix;
        if (p < 1) requestAnimationFrame(tick);
        else el.textContent = prefix + target.toFixed(decimals) + suffix;
      }
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.4 });
  statNums.forEach(function (n) { statObs.observe(n); });
}