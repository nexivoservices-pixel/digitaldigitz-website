/* Isometric crossroads: the DigitalDigitz mark at the centre, one business on each corner. Drawn once into #dio. */
(() => {
const host = document.getElementById('dio');
if (!host) return;
const S = 30, C = .8660254, N = .5, OX = 400, OY = 196, W = 800, H = 650;
const P = (x, y, z = 0) => [OX + (x - y) * C * S, OY + (x + y) * N * S - z * S];
const pts = a => a.map(p => P(...p).map(v => v.toFixed(1)).join(',')).join(' ');
const poly = (a, f, extra = '') => `<polygon points="${pts(a)}" fill="${f}" ${extra}/>`;
const box = (x, y, z, w, l, h, [t, lf, rt], extra = '') => {
  const z1 = z + h;
  return `<g ${extra}>` +
    poly([[x + w, y, z], [x + w, y + l, z], [x + w, y + l, z1], [x + w, y, z1]], rt) +
    poly([[x, y + l, z], [x + w, y + l, z], [x + w, y + l, z1], [x, y + l, z1]], lf) +
    poly([[x, y, z1], [x + w, y, z1], [x + w, y + l, z1], [x, y + l, z1]], t) + '</g>';
};
const flat = (x, y, w, l, f, z = .02, extra = '') => poly([[x, y, z], [x + w, y, z], [x + w, y + l, z], [x, y + l, z]], f, extra);
const ring = (cx, cy, r, z = .02, n = 36) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI; return [cx + r * Math.cos(a), cy + r * Math.sin(a), z]; });
/* face on the left-front wall (plane y = yy), from x0..x1, z0..z1 */
const fy = (yy, x0, x1, z0, z1, f, extra = '') => poly([[x0, yy, z0], [x1, yy, z0], [x1, yy, z1], [x0, yy, z1]], f, extra);
/* face on the right-front wall (plane x = xx), from y0..y1, z0..z1 */
const fx = (xx, y0, y1, z0, z1, f, extra = '') => poly([[xx, y0, z0], [xx, y1, z0], [xx, y1, z1], [xx, y0, z1]], f, extra);

const INK = ['#0c252a', '#12343a', '#071b1f'];
/* An electric bike with a rider, heading along x or y */
function bike(x, y, dir, col, rider = true, k = 1.35) {
  const A = (a, b, z) => dir === 'x' ? [x + a * k, y + b * k, z * k] : [x + b * k, y + a * k, z * k];
  const wheel = a => Array.from({ length: 22 }, (_, i) => { const t = i / 22 * 2 * Math.PI; return A(a + .2 * Math.cos(t), 0, .2 + .2 * Math.sin(t)); });
  const bx = dir === 'x' ? box(x - .42 * k, y - .12 * k, .2 * k, .84 * k, .24 * k, .2 * k, col) : box(x - .12 * k, y - .42 * k, .2 * k, .24 * k, .84 * k, .2 * k, col);
  let s = poly(wheel(-.36), '#041013') + poly(wheel(.36), '#041013') + bx;
  if (rider) {
    s += dir === 'x' ? box(x - .24 * k, y - .1 * k, .4 * k, .22 * k, .2 * k, .42 * k, INK) : box(x - .1 * k, y - .24 * k, .4 * k, .2 * k, .22 * k, .42 * k, INK);
    const [hx, hy] = P(...A(-.13, 0, 1.02));
    s += `<circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="${(5.2 * k).toFixed(1)}" fill="${col[0]}"/>`;
  }
  return s;
}

let svg = '';
/* plate */
svg += box(0, 0, -.7, 14, 14, .7, ['#f4f6f5', '#1f7a7d', '#0f5658']);
/* corner pads */
svg += flat(.5, .5, 5.3, 5.3, '#e7e4ff') + flat(8.2, .5, 5.3, 5.3, '#ffe1e2') + flat(.5, 8.2, 5.3, 5.3, '#d6f7e8') + flat(8.2, 8.2, 5.3, 5.3, '#ffefd4');
/* roads */
svg += flat(0, 6.1, 14, 1.8, '#12343a', .03) + flat(6.1, 0, 1.8, 14, '#12343a', .03);
svg += `<path d="M${P(0, 7, .04)} L${P(5.8, 7, .04)} M${P(8.2, 7, .04)} L${P(14, 7, .04)} M${P(7, 0, .04)} L${P(7, 5.8, .04)} M${P(7, 8.2, .04)} L${P(7, 14, .04)}" stroke="#f4f6f5" stroke-opacity=".55" stroke-width="1.6" stroke-dasharray="7 9" fill="none"/>`;
/* glowing links from the centre out to each business */
const link = (a, b, c, cls) => `<path class="dl ${cls}" d="M${P(...a)} L${P(...b)} L${P(...c)}" pathLength="100"/>`;
svg += link([7, 7, .05], [7, 3.2, .05], [5.8, 3.2, .05], 'dl-sw') + link([7, 7, .05], [10.8, 7, .05], [10.8, 5.8, .05], 'dl-nj') +
       link([7, 7, .05], [3.2, 7, .05], [3.2, 8.2, .05], 'dl-ev') + link([7, 7, .05], [7, 10.8, .05], [8.2, 10.8, .05], 'dl-pos');

/* SOFTWARE office (back corner) */
svg += box(1.1, 1.1, 0, 3.6, 3.6, 4.4, ['#4a41a0', '#2b2566', '#1a1640']);
let wi = 0;
for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) {
  const z0 = .5 + r * .78, x0 = 1.42 + c * .82, y0 = 1.42 + c * .82;
  svg += fy(4.7, x0, x0 + .5, z0, z0 + .46, '#3a338a', `class="win" style="--i:${(wi * 7) % 20}"`);
  svg += fx(4.7, y0, y0 + .5, z0, z0 + .46, '#2a2470', `class="win w2" style="--i:${(wi * 11) % 20}"`);
  wi++;
}
svg += box(2.4, 2.4, 4.4, 1, 1, .5, ['#8a7dff', '#6a5ee0', '#5246c0']);

/* trees */
const tree = (x, y) => box(x - .06, y - .06, 0, .12, .12, .55, ['#5a3e2b', '#4a3222', '#3a271a']) +
  (([X, Y]) => `<circle cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="13" fill="#1a9467"/><circle cx="${(X - 3).toFixed(1)}" cy="${(Y - 4).toFixed(1)}" r="8" fill="#3fe0a0" opacity=".55"/>`)(P(x, y, 1));
svg += tree(.9, 5.1) + tree(5.1, .9);
/* NINJA studio + billboard (right corner) */
svg += box(9.4, .9, 0, 3.4, 2.2, 1.9, ['#1c1c1c', '#0d0d0d', '#000']);
svg += fy(3.1, 9.6, 12.6, 1.6, 1.72, '#e3161f');
svg += box(9.35, 4.35, 0, .16, .16, 2.3, ['#2b2b2b', '#1a1a1a', '#0d0d0d']) + box(12.45, 4.35, 0, .16, .16, 2.3, ['#2b2b2b', '#1a1a1a', '#0d0d0d']);
svg += box(9.1, 4.5, 2.2, 3.8, .12, 2.1, ['#2b2b2b', '#000', '#111']);
svg += tree(13.1, 5.2);

/* CENTRE island with the mark */
svg += poly(ring(7, 7, .8, .05), '#bdeff1');
svg += `<polygon class="dio-ping" points="${pts(ring(7, 7, .8, .06))}" fill="none" stroke="#00c4cc" stroke-width="2"/>`;
svg += box(6.6, 6.6, 0, .8, .8, 1.1, ['#00c4cc', '#0a9aa1', '#07767b']);

/* moving bikes on the two front lanes */
svg += `<g class="vh vh-a">${bike(4, 7.6, 'x', ['#f4f6f5', '#c9d5d6', '#a9b8ba'])}</g>`;
svg += `<g class="vh vh-a vh-2">${bike(4, 7.6, 'x', ['#3fe0a0', '#22b97f', '#1a9467'])}</g>`;
svg += `<g class="vh vh-b">${bike(7.6, 4, 'y', ['#ffb547', '#e5952a', '#c97e1c'])}</g>`;
svg += `<g class="vh vh-b vh-2">${bike(7.6, 4, 'y', ['#00c4cc', '#0a9aa1', '#07767b'])}</g>`;

/* EV charging (left corner): canopy, chargers, parked bikes */
const posts = [1.5, 3.1, 4.7];
svg += box(1, 8.75, 0, .12, .12, 2.3, INK) + box(5.1, 8.75, 0, .12, .12, 2.3, INK);
svg += box(.8, 8.5, 2.3, 4.6, 1.3, .16, ['#3fe0a0', '#22b97f', '#1a9467']);
posts.forEach(px => {
  svg += box(px - .2, 8.9, 0, .4, .4, 1.5, INK);
  svg += fy(9.31, px - .12, px + .12, .95, 1.3, '#3fe0a0');
});
posts.forEach((px, i) => {
  svg += `<path d="M${P(px, 9.3, .9)} Q${P(px, 10, .1)} ${P(px, 10.6, .45)}" stroke="#041013" stroke-width="2" fill="none"/>`;
  svg += bike(px, 11.2, 'y', i === 1 ? ['#f4f6f5', '#c9d5d6', '#a9b8ba'] : ['#00c4cc', '#0a9aa1', '#07767b'], false);
});

svg += tree(.9, 13.1) + tree(5.2, 13.2);
/* POS shop (front corner) */
svg += tree(13.1, 8.7);
svg += box(9.1, 9.1, 0, 3.8, 3, 2.3, ['#e8c88e', '#fff6e6', '#f0dcbc']);
svg += fy(12.11, 9.5, 11.3, .35, 1.45, '#12343a') + fy(12.11, 11.7, 12.5, 0, 1.45, '#0c252a');
svg += fx(12.91, 9.5, 11.6, .35, 1.45, '#1d454c');
svg += box(9.3, 12.1, 1.6, 3.4, .55, .1, ['#ffb547', '#e5952a', '#c97e1c']);
svg += box(10.1, 12.85, 0, 1.4, .5, .8, INK);
svg += box(10.6, 12.95, .8, .3, .24, .36, ['#ffb547', '#e5952a', '#c97e1c']);
svg += tree(8.8, 13.1);

host.innerHTML = `<svg class="dio-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${svg}</svg><div class="dio-ui"></div>`;

/* Screen-aligned overlays placed at iso points */
const ui = host.querySelector('.dio-ui');
const at = (x, y, z, html, cls, style = '') => { const [X, Y] = P(x, y, z); return `<div class="${cls}" style="left:${X.toFixed(1)}px;top:${Y.toFixed(1)}px;${style}">${html}</div>`; };
/* billboard face: a div mapped onto the plane y = 4.5 */
const [bX, bY] = P(9.1, 4.62, 4.3);
let o = `<div class="dio-bb" style="left:${bX.toFixed(1)}px;top:${bY.toFixed(1)}px;width:${3.8 * S}px;height:${2.1 * S}px">
  <div class="bb-ad a1"><b>Free strategy call</b><span>Book this week</span></div>
  <div class="bb-ad a2"><b>Fill your calendar</b><span>Ads that book calls</span></div>
  <div class="bb-ad a3"><b>Launch in 7 days</b><span>Ads and funnels</span></div></div>`;
/* shop sign on the facade */
const [sX, sY] = P(9.5, 12.12, 2.15);
o += `<div class="dio-sign" style="left:${sX.toFixed(1)}px;top:${sY.toFixed(1)}px;width:${3 * S}px;height:${.42 * S}px">Open: card, tap, QR</div>`;
o += at(7, 7, 1.5, '<img src="img/mark.svg" alt="">', 'dio-mark');
o += at(3, 3, 5.9, '<i style="--c:var(--sw)"></i>Software house', 'dio-lb lb-sw');
o += at(10.2, 2, 6, '<i style="--c:var(--nj)"></i>The Ninja Agency', 'dio-lb lb-nj');
o += at(2.8, 10.4, 3.9, '<i style="--c:var(--ev)"></i>EV bikes &amp; charging', 'dio-lb lb-ev');
o += at(13.4, 10.2, 2.9, '<i style="--c:var(--pos)"></i>POS &amp; biometrics', 'dio-lb lb-pos');
posts.forEach((px, i) => { o += at(px, 11.2, 1.45, '<u></u>', 'dio-bat', `--d:${i * -1.6}s`); });
o += at(10.75, 13.05, 1.25, '<span class="dio-rc"><i></i><i></i><i></i></span><b class="dio-paid">Paid Rs 2,450</b>', 'dio-pos');
o += at(1.2, 5.0, 2.7, '<small>deploy</small><u><i></i></u><b>Live</b>', 'dio-dep');
o += at(13.1, 2.5, 2.1, '<b class="cb c1">Call booked 10:00</b><b class="cb c2">Call booked 14:30</b><b class="cb c3">Call booked 11:00</b>', 'dio-calls');
ui.innerHTML = o;
})();
