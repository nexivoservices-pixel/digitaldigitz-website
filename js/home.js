{
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* Nav */
const nv = $('.nv'), menu = $('#nv-menu');
const onScroll = () => nv.classList.toggle('sc', scrollY > 16);
addEventListener('scroll', onScroll, { passive: true }); onScroll();
menu.addEventListener('click', () => { const o = nv.classList.toggle('open'); menu.setAttribute('aria-expanded', o); });
$$('.nv-links a').forEach(a => a.addEventListener('click', () => { nv.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); }));

/* Scenes keep their desktop layout and scale down to fit their column */
const fits = $$('.fit');
function fit() {
  fits.forEach(f => {
    const w = +f.dataset.w, p = f.parentElement, cs = getComputedStyle(p);
    const avail = p.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const zh = f.dataset.vh && innerWidth > 1060 ? (innerHeight - +(f.dataset.vo || 140)) / +f.dataset.vh : 9;
    const z = Math.max(+(f.dataset.min || 0), Math.min(+(f.dataset.max || 1), avail / w, zh));
    f.style.width = w + 'px';
    f.style.zoom = z;
    f.style.marginLeft = w * z > avail ? ((avail - w * z) / 2 / z) + 'px' : '';
  });
}
const fitRO = new ResizeObserver(fit);
fits.forEach(f => fitRO.observe(f.parentElement));
addEventListener('resize', fit);
fit();

/* Platform strip */
const L1 = [['meta','Meta'],['instagram','Instagram'],['facebook','Facebook'],['googleads','Google Ads'],['youtube','YouTube'],['google','Google'],['whatsapp','WhatsApp'],['calendly','Calendly']];
const L2 = [['android','Android'],['apple','iOS'],['linux','Linux'],['kubernetes','Kubernetes'],['visa','Visa'],['mastercard','Mastercard'],['whatsapp','WhatsApp Business']];
const pill = ([k, n]) => `<span class="tl-i"><img src="img/logos-c/${k}.svg" alt="" height="24">${n}</span>`;
[['#tl-a', L1], ['#tl-b', L2]].forEach(([id, list]) => {
  const set = list.concat(list).map(pill).join('');
  $(id).innerHTML = set + `<span style="display:contents" aria-hidden="true">${set}</span>`;
});

/* ERP plot map: plots are acquired step by step; one plot is selected and labelled */
$('#erp-map').innerHTML = Array.from({ length: 60 }, (_, k) => {
  const h = (k * 37 + 11) % 100, col = k % 10, row = Math.floor(k / 10);
  if (k === 23) return `<i class="sel s2" style="--d:0"><span class="erp-pin"><b>Khasra 214</b><small>12 kanal 6 marla</small></span></i>`;
  const c = h < 26 ? 'pre' : h < 74 ? 's' + (1 + Math.min(4, Math.floor(col / 2))) : '';
  return `<i class="${c}" style="--d:${row * 70 + (col % 2) * 60}"></i>`;
}).join('');

/* Step runner: adds the classes in data-seq one by one, then loops */
const fmt = (n, v) => (n.dataset.pre || '') + Math.round(v).toLocaleString('en-US') + (n.dataset.suf || '');
const seqs = $$('.seq').map(el => {
  const steps = el.dataset.seq.split(',').map(s => { const [c, t] = s.split(':'); return [c, +t]; });
  const once = el.hasAttribute('data-once');
  const nums = $$('[data-to]', el);
  let i = 0, timer = 0, live = false, done = false, gen = 0;
  const count = c => nums.filter(n => n.dataset.on === c).forEach(n => {
    const a = +n.dataset.from, b = +n.dataset.to, t0 = performance.now(), d = 1300, g = gen;
    const f = now => {
      const k = Math.min(1, (now - t0) / d), e = 1 - Math.pow(1 - k, 3);
      n.textContent = fmt(n, a + (b - a) * e);
      if (k < 1 && g === gen) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  });
  const reset = () => {
    gen++;
    el.classList.add('rs');
    steps.forEach(([c]) => el.classList.remove(c));
    nums.forEach(n => n.textContent = fmt(n, +n.dataset.from));
    void el.offsetWidth;
    el.classList.remove('rs');
    i = 0;
  };
  const final = () => { steps.forEach(([c]) => el.classList.add(c)); nums.forEach(n => n.textContent = fmt(n, +n.dataset.to)); done = true; };
  const tick = () => {
    if (!live) return;
    if (i >= steps.length) {
      if (once) { done = true; live = false; return; }
      reset(); timer = setTimeout(tick, 350); return;
    }
    const [c, d] = steps[i++];
    el.classList.add(c); count(c);
    timer = setTimeout(tick, d);
  };
  return {
    el, steps,
    start() { if (RM) { final(); return; } if (live || done) return; live = true; reset(); timer = setTimeout(tick, 250); },
    stop() { if (!live) return; live = false; gen++; clearTimeout(timer); }
  };
});

const inView = new Set();
function sync() {
  seqs.forEach(s => {
    const off = s.el.classList.contains('bz-sc') && !s.el.classList.contains('on');
    (inView.has(s.el) && !off) ? s.start() : s.stop();
  });
}
const seqIO = new IntersectionObserver(es => {
  es.forEach(e => e.isIntersecting ? inView.add(e.target) : inView.delete(e.target));
  sync();
}, { threshold: .3 });
seqs.forEach(s => seqIO.observe(s.el));
if (RM) seqs.forEach(s => s.start());

/* Business chapters: pinned on large screens, the colour changes as you scroll */
const bc = $('.bc'), chs = $$('.bc-ch', bc), navB = $$('.bc-nav button', bc);
const chBg = ['#3fe0a0', '#ffb547', '#8a7dff', '#e3161f'], chFg = ['#041013', '#041013', '#041013', '#ffffff'];
const pinMQ = matchMedia('(min-width: 1000px) and (min-height: 620px)');
let pinned = false, act = -1;
function setAct(n) {
  if (n === act) return;
  act = n;
  seqs.filter(s => s.el.classList.contains('bz-sc')).forEach(s => s.stop());
  chs.forEach((c, k) => { c.classList.toggle('on', k === n); $('.bz-sc', c).classList.toggle('on', k === n); });
  navB.forEach((b, k) => { b.classList.toggle('on', k === n); b.setAttribute('aria-current', k === n ? 'true' : 'false'); });
  bc.style.setProperty('--cb', chBg[n]);
  bc.style.setProperty('--cf', chFg[n]);
  sync();
}
let engaged = false;
function chScroll() {
  if (!pinned) return;
  const total = bc.offsetHeight - innerHeight, top = bc.getBoundingClientRect().top;
  const p = Math.min(1, Math.max(0, -top / total));
  const now = top <= 1 && top > -total;
  if (now && !engaged) { act = -1; }   /* the chapters just locked into place: start the scene fresh */
  engaged = now;
  setAct(Math.min(3, Math.floor(p * 4)));
  navB.forEach((b, k) => b.style.setProperty('--p', Math.min(1, Math.max(0, p * 4 - k)).toFixed(3)));
}
function chMode() {
  pinned = pinMQ.matches && !RM;
  bc.classList.toggle('pin', pinned);
  if (pinned) { act = -1; chScroll(); }
  else { act = -1; chs.forEach(c => { c.classList.add('on'); $('.bz-sc', c).classList.add('on'); }); sync(); }
}
navB.forEach((b, k) => b.addEventListener('click', () => {
  const total = bc.offsetHeight - innerHeight;
  scrollTo({ top: bc.offsetTop + total * (k + .08) / 4, behavior: RM ? 'auto' : 'smooth' });
}));
addEventListener('scroll', chScroll, { passive: true });
pinMQ.addEventListener('change', chMode);
chMode();

/* Jazz Mosafir phones */
const phones = $$('#wk-phones .ph');
let front = 1, phonesSeen = false;
const setPhones = () => phones.forEach((p, k) => p.dataset.pos = (k - front + 3) % 3);
phones.forEach((p, k) => p.addEventListener('click', () => { front = k; setPhones(); }));
setPhones();
const phIO = new IntersectionObserver(([e]) => phonesSeen = e.isIntersecting, { threshold: .3 });
phIO.observe($('#wk-phones'));
if (!RM) setInterval(() => { if (phonesSeen && !document.hidden) { front = (front + 1) % 3; setPhones(); } }, 3600);

/* Enquiry: the WhatsApp link carries the visitor's message */
const form = $('#ct-form'), wa = $('#ct-wa');
function updateWA() {
  const d = new FormData(form);
  const lines = [
    `Enquiry from digitaldigitz.com: ${d.get('team')}`,
    d.get('name') && `Name: ${d.get('name')}`,
    d.get('phone') && `Phone: ${d.get('phone')}`,
    d.get('msg') && `${d.get('msg')}`
  ].filter(Boolean);
  wa.href = 'https://wa.me/923068888878?text=' + encodeURIComponent(lines.join('\n'));
}
form.addEventListener('input', updateWA);
form.addEventListener('change', updateWA);
form.addEventListener('submit', e => { e.preventDefault(); wa.click(); });
updateWA();
}
