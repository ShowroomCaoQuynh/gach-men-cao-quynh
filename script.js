const root = document.documentElement;
const ZALO = 'https://zalo.me/0975729739';

/* ---------- Menu ---------- */
const burger = document.querySelector('.burger');
const setMenu = (open) => {
  root.classList.toggle('menu-open', open);
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
};
burger.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));

const closeSubs = (except) => document.querySelectorAll('.menu .show').forEach((li) => {
  if (li === except) return;
  li.classList.remove('show');
  li.querySelector('.sub-toggle').setAttribute('aria-expanded', false);
});
document.querySelectorAll('.sub-toggle').forEach((button) => {
  button.addEventListener('click', () => {
    const li = button.parentElement;
    closeSubs(li);
    button.setAttribute('aria-expanded', li.classList.toggle('show'));
  });
});
document.querySelectorAll('.menu a').forEach((a) => a.addEventListener('click', () => { setMenu(false); closeSubs(); }));
document.addEventListener('click', (e) => { if (!e.target.closest('.menu')) closeSubs(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { setMenu(false); closeSubs(); } });
matchMedia('(min-width: 961px)').addEventListener('change', () => setMenu(false));

/* ---------- Nút "Xem tất cả" cho nhóm có nhiều hơn 12 mẫu ---------- */
document.querySelectorAll('.grid.long').forEach((grid) => {
  const total = grid.children.length;
  if (total <= 12) return;
  const button = document.createElement('button');
  button.className = 'btn show-all';
  button.textContent = `Xem tất cả ${total} ảnh`;
  button.addEventListener('click', () => {
    grid.classList.add('open');
    button.remove();
    grid.children[12].focus({ preventScroll: true });
  });
  grid.after(button);
});

/* ---------- Tô sáng nhóm sản phẩm đang xem ---------- */
const tabs = [...document.querySelectorAll('.tabs a')];
if (tabs.length) {
  const bar = document.querySelector('.tabs ul');
  const groups = tabs.map((a) => document.querySelector(a.getAttribute('href')));
  let current = -1;
  const mark = () => {
    let index = 0;
    groups.forEach((g, i) => { if (g.getBoundingClientRect().top < 180) index = i; });
    if (index === current) return;
    current = index;
    tabs.forEach((a, i) => a.classList.toggle('on', i === index));
    const tab = tabs[index].parentElement;
    bar.scrollLeft = tab.offsetLeft - bar.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2;
  };
  addEventListener('scroll', mark, { passive: true });
  mark();
}

/* ---------- Xem ảnh lớn: phím mũi tên, vuốt ngang, nút Back để đóng ---------- */
const photos = [...document.querySelectorAll('a.zoom')];
if (photos.length && window.HTMLDialogElement) {
  const icon = (d) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const viewer = document.createElement('dialog');
  viewer.className = 'viewer';
  viewer.setAttribute('aria-label', 'Xem ảnh lớn');
  viewer.innerHTML = `
    <div class="viewer-top"><span class="count"></span><button class="shut" aria-label="Đóng">${icon('M6 6l12 12M18 6L6 18')}</button></div>
    <div class="viewer-stage"><img alt="">
      <button class="prev" aria-label="Ảnh trước">${icon('M15 5l-7 7 7 7')}</button>
      <button class="next" aria-label="Ảnh sau">${icon('M9 5l7 7-7 7')}</button></div>
    <div class="viewer-bottom"><strong class="name"></strong><a class="btn gold" href="${ZALO}" target="_blank" rel="noopener">Hỏi mẫu này qua Zalo</a></div>`;
  document.body.append(viewer);
  const $ = (s) => viewer.querySelector(s);
  const picture = $('.viewer-stage img');
  let list = [];
  let at = 0;

  const show = (i) => {
    at = (i + list.length) % list.length;
    const small = list[at].querySelector('img');
    // Hiện ảnh nhỏ ngay, thay bằng ảnh gốc khi tải xong
    picture.src = small.src;
    picture.alt = small.alt;
    const full = new Image();
    full.onload = () => { if (list[at].href === full.src) picture.src = full.src; };
    full.src = list[at].href;
    $('.name').textContent = small.alt;
    $('.count').textContent = `${at + 1} / ${list.length}`;
  };
  const close = () => { if (history.state && history.state.viewer) history.back(); else viewer.close(); };

  photos.forEach((a) => a.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    list = [...a.parentElement.querySelectorAll('a.zoom')];
    show(list.indexOf(a));
    viewer.showModal();
    root.classList.add('viewer-open');
    history.pushState({ viewer: true }, '');
  }));
  addEventListener('popstate', () => { if (viewer.open) viewer.close(); });
  viewer.addEventListener('close', () => {
    root.classList.remove('viewer-open');
    list[at].focus({ preventScroll: true });
  });
  viewer.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  $('.shut').addEventListener('click', close);
  $('.prev').addEventListener('click', () => show(at - 1));
  $('.next').addEventListener('click', () => show(at + 1));
  viewer.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(at - 1);
    if (e.key === 'ArrowRight') show(at + 1);
  });

  let startX = null;
  let startY = 0;
  const stage = $('.viewer-stage');
  stage.addEventListener('touchstart', (e) => {
    const zoomed = window.visualViewport && visualViewport.scale > 1.05;
    startX = e.touches.length === 1 && !zoomed ? e.touches[0].clientX : null;
    startY = e.touches[0].clientY;
  }, { passive: true });
  stage.addEventListener('touchend', (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(at + (dx < 0 ? 1 : -1));
    startX = null;
  });
}
