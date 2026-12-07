/**
 * Page loader: a full-screen percentage counter (#page-loader in index.html).
 *  - Stays up for at least MIN_TIME ms with a smooth eased count.
 *  - If the real load takes longer, the percentage follows actual resource progress
 *    (images, stylesheets) until window "load".
 * The fade-out length comes from the --motion-slow token, which drops to 0s under
 * prefers-reduced-motion; the minimum display time is skipped then too.
 */

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const MIN_TIME = reducedMotion ? 0 : 2000; // ms

export function startLoader() {
  const loaderEl = document.getElementById("page-loader");
  const pctEl = document.getElementById("loader-percent");
  if (!loaderEl || !pctEl) return;

  const startTime = performance.now();
  const fadeMs = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--motion-slow")) * 1000 || 0;
  document.body.style.overflow = "hidden";

  /* real page-load progress */
  const resources = [...document.querySelectorAll('img, link[rel="stylesheet"]')].map((el) => {
    const entry = { done: el.tagName === "IMG" ? el.complete : !!el.sheet };
    if (!entry.done) {
      const markDone = () => { entry.done = true; };
      el.addEventListener("load", markDone, { once: true });
      el.addEventListener("error", markDone, { once: true });
    }
    return entry;
  });
  let windowLoaded = document.readyState === "complete";
  if (!windowLoaded) window.addEventListener("load", () => { windowLoaded = true; }, { once: true });

  const realProgress = () => {
    if (windowLoaded) return 100;
    if (!resources.length) return 0;
    return (resources.filter((r) => r.done).length / resources.length) * 100;
  };
  /* simulated time-based progress, ease-out cubic */
  const timeProgress = (elapsed) => {
    const t = MIN_TIME ? Math.min(elapsed / MIN_TIME, 1) : 1;
    return (1 - Math.pow(1 - t, 3)) * 99;
  };

  let displayed = 0;
  const finish = () => {
    pctEl.textContent = "100%";
    loaderEl.classList.add("is-done");
    setTimeout(() => {
      loaderEl.hidden = true;
      document.body.style.overflow = "";
    }, fadeMs);
  };
  const tick = () => {
    const elapsed = performance.now() - startTime;
    const target = elapsed < MIN_TIME ? Math.max(timeProgress(elapsed), Math.min(realProgress(), 99)) : Math.max(99, realProgress());
    displayed += (target - displayed) * 0.3;
    if (displayed > target) displayed = target;
    const complete = windowLoaded && elapsed >= MIN_TIME;
    if (complete) { finish(); return; }
    pctEl.textContent = `${Math.min(99, Math.round(displayed))}%`;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
