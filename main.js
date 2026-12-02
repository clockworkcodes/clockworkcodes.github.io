/* =========================================================
   clockwork code — behaviour
   ========================================================= */
(() => {
  "use strict";

  const PROMO = "kwiz25";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- toast ---------- */
  const toast = $("[data-toast]");
  const toastText = $("[data-toast-text]");
  const toastCopy = $("[data-toast-copy]");
  let toastTimer;

  function showToast(text, { egg = false, copyValue = null, ms = 2600 } = {}) {
    clearTimeout(toastTimer);
    toast.classList.toggle("is-egg", egg);
    toastText.textContent = text;
    toastCopy.hidden = !copyValue;
    toastCopy.textContent = "скопировать";
    toastCopy.dataset.value = copyValue || "";
    toast.hidden = false;
    if (!egg) toastTimer = setTimeout(hideToast, ms);
  }
  function hideToast() { toast.hidden = true; }
  $("[data-toast-close]").addEventListener("click", hideToast);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") hideToast(); });

  async function copyText(value) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      const ta = Object.assign(document.createElement("textarea"), { value });
      ta.style.cssText = "position:fixed;opacity:0";
      document.body.append(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    }
  }

  toastCopy.addEventListener("click", async () => {
    const ok = await copyText(toastCopy.dataset.value);
    toastCopy.textContent = ok ? "скопировано" : "не вышло — выдели вручную";
  });

  /* ---------- copy contact buttons ---------- */
  $$("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy;
      const ok = await copyText(value);
      if (ok) {
        btn.classList.add("is-done");
        btn.textContent = "скопировано";
        showToast(`> скопировано: ${value}`);
        setTimeout(() => { btn.classList.remove("is-done"); btn.textContent = "копировать"; }, 1800);
      } else {
        showToast("> не удалось скопировать — выдели текст вручную");
      }
    });
  });

  /* ---------- mobile nav ---------- */
  const burger = $("[data-burger]");
  const nav = $("#nav");
  const setNav = (open) => {
    burger.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
  };
  burger.addEventListener("click", () => setNav(burger.getAttribute("aria-expanded") !== "true"));
  $$("a", nav).forEach((a) => a.addEventListener("click", () => setNav(false)));

  /* ---------- active section in nav ---------- */
  const navLinks = new Map($$("a", nav).map((a) => [a.hash.slice(1), a]));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      const link = navLinks.get(en.target.id);
      if (link && en.isIntersecting) {
        navLinks.forEach((l) => l.classList.remove("is-active"));
        link.classList.add("is-active");
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  navLinks.forEach((_, id) => { const el = document.getElementById(id); if (el) io.observe(el); });

  /* ---------- hero gear: rotation bound to scroll ---------- */
  const gBig = $("[data-gear-big]");
  const gSmall = $("[data-gear-small]");
  const phase = Number(gSmall?.dataset.phase || 0);
  const RATIO = 16 / 10; // зубья большой / малой — шестерни в зацеплении
  let target = 0, current = 0, raf = 0;

  const onScroll = () => {
    target = window.scrollY * 0.09; // градусов на пиксель скролла
    if (!raf) raf = requestAnimationFrame(tick);
  };
  function tick() {
    current += (target - current) * (reduceMotion ? 1 : 0.12);
    gBig.style.transform = `rotate(${current.toFixed(2)}deg)`;
    gSmall.style.transform = `rotate(${(phase - current * RATIO).toFixed(2)}deg)`;
    raf = Math.abs(target - current) > 0.05 ? requestAnimationFrame(tick) : 0;
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- easter egg #1: 5 clicks on the logo gear ---------- */
  const gearBtn = $("[data-gear]");
  let clicks = 0, logoRot = 0, resetTimer;

  gearBtn.addEventListener("click", () => {
    clicks += 1;
    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      clicks = 0;
      gearBtn.classList.remove("is-spinning");
    }, 1600);

    // каждый клик — рывок сильнее предыдущего
    logoRot += 36 * clicks;
    gearBtn.classList.add("is-jolt");
    gearBtn.style.setProperty("--logo-rot", `${logoRot}deg`);
    setTimeout(() => gearBtn.classList.remove("is-jolt"), 180);

    if (clicks >= 3) {
      gearBtn.style.setProperty("--spin-dur", `${(1.4 / (clicks - 2)).toFixed(2)}s`);
      gearBtn.classList.add("is-spinning");
    }

    if (clicks >= 5) {
      clicks = 0;
      clearTimeout(resetTimer);
      setTimeout(() => gearBtn.classList.remove("is-spinning"), 900);
      showToast(`> ACCESS GRANTED: промокод ${PROMO} — скидка 25% на первую услугу.`, { egg: true, copyValue: PROMO });
      toastCopy.focus({ preventScroll: true });
    }
  });

  /* ---------- easter egg #2: console ---------- */
  const ascii = String.raw`
       _            _                       _                     _
   ___| | ___   ___| | ____      _____  _ _| | __   ___ ___   __| | ___
  / __| |/ _ \ / __| |/ /\ \ /\ / / _ \| '__| |/ /  / __/ _ \ / _' |/ _ \
 | (__| | (_) | (__|   <  \ V  V / (_) | |  |   <  | (_| (_) | (_| |  __/
  \___|_|\___/ \___|_|\_\  \_/\_/ \___/|_|  |_|\_\  \___\___/ \__,_|\___|
`;
  console.log(`%c${ascii}`, "color:#E5A93C;font-family:monospace;font-size:11px;line-height:1.1");
  console.log(
    "%c> ты заглянул под капот. уважаю.%c\n> промокод: %c" + PROMO + "%c — скидка 25% на первую услугу. назови его при заказе.",
    "color:#f5f5f5;font-family:monospace", "color:#888;font-family:monospace",
    "background:#E5A93C;color:#000;font-family:monospace;font-weight:700;padding:1px 6px", "color:#888;font-family:monospace"
  );
})();
