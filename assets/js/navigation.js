// Normal fragment links keep working without JavaScript.
(() => {
  const nav = document.querySelector('.ml-navigation');
  const links = Array.from(nav.querySelectorAll('a[href^="#"]'));
  const items = links.map(link => ({link, heading: document.getElementById(link.hash.slice(1))}))
    .filter(item => item.heading);
  if (!items.length) return;
  let current;
  let requested = location.hash;
  let scheduled = false;
  function update() {
    scheduled = false;
    const line = Math.max(0, nav.getBoundingClientRect().bottom) + 22;
    const atEnd = document.documentElement.scrollHeight <= innerHeight + window.scrollY + 2;
    let active = items[0];
    for (const item of items) {
      if (item.heading.getBoundingClientRect().top <= line) active = item;
    }
    // Multiple end-of-page anchors can share the same final scroll position.
    if (atEnd) {
      const target = items.find(item => item.link.hash === requested);
      if (target && target.heading.getBoundingClientRect().top >= line - 24) active = target;
      else if (window.scrollY > 1) active = items[items.length - 1];
    }
    if (current === active) return;
    if (current) current.link.removeAttribute('aria-current');
    active.link.setAttribute('aria-current', 'location');
    current = active;
  }
  function schedule() {
    if (!scheduled) requestAnimationFrame(update);
    scheduled = true;
  }
  function measure() {
    document.documentElement.style.setProperty('--ml-offset', nav.offsetHeight + 18 + 'px');
    schedule();
  }
  window.addEventListener('hashchange', () => { requested = location.hash; schedule(); });
  nav.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (link && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      requested = link.hash;
      schedule();
    }
  });
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(nav);
  measure();
})();
