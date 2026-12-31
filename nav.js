// Marks the section being read in the sidebar navigation, and scrolls the right
// column when the pointer or keyboard focus is outside it.
(() => {
  "use strict";
  const main = document.querySelector("#main");
  const sidebar = document.querySelector(".sidebar");
  if (!main || !sidebar) throw new Error("nav.js: #main or .sidebar is missing");
  const links = [...document.querySelectorAll(".nav a")];
  const sections = links.map((link) => {
    const section = document.querySelector(link.getAttribute("href"));
    if (!section) throw new Error(`nav.js: no section for ${link.getAttribute("href")}`);
    return section;
  });

  // On wide screens the right column scrolls. On narrow ones the page does.
  const mainScrolls = () => getComputedStyle(main).overflowY === "auto";

  function update() {
    const scroller = mainScrolls() ? main : document.documentElement;
    const atEnd = scroller.clientHeight + scroller.scrollTop >= scroller.scrollHeight - 2;
    // Just below where a clicked section lands, so short sections still count.
    const line = parseFloat(getComputedStyle(scroller).scrollPaddingTop) + 48;
    if (Number.isNaN(line)) throw new Error("nav.js: scroll-padding-top is not set");
    let current = 0;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= line) current = i;
    });
    if (atEnd) current = sections.length - 1;
    links.forEach((link, i) => {
      if (i === current) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  // Scrolling over the sidebar moves the right column. Once that column is at its end,
  // or when the sidebar itself has more to show, the browser scrolls and bounces the sidebar.
  sidebar.addEventListener("wheel", (event) => {
    if (!mainScrolls() || event.ctrlKey || !event.cancelable) return;
    if (sidebar.scrollHeight - sidebar.clientHeight > 1) return;
    const room = event.deltaY < 0 ? main.scrollTop : main.scrollHeight - main.clientHeight - main.scrollTop;
    if (room < 1) return;
    event.preventDefault();
    const unit = [1, 16, main.clientHeight][event.deltaMode];
    main.scrollBy({ top: event.deltaY * unit, behavior: "instant" });
  }, { passive: false });

  addEventListener("keydown", (event) => {
    if (!mainScrolls() || event.defaultPrevented || main.contains(event.target)) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const page = main.clientHeight * 0.875;
    const steps = {
      ArrowDown: 40,
      ArrowUp: -40,
      PageDown: page,
      PageUp: -page,
      " ": event.shiftKey ? -page : page,
      Home: -main.scrollHeight,
      End: main.scrollHeight,
    };
    if (!Object.hasOwn(steps, event.key)) return;
    event.preventDefault();
    main.scrollBy({ top: steps[event.key] });
  });

  // Scroll events do not bubble, so capture them from either scroller.
  addEventListener("scroll", update, { capture: true, passive: true });
  addEventListener("resize", update);
  update();
})();
