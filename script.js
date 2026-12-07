const $ = id => document.getElementById(id);
const R = n => 'R$ ' + n.toFixed(2).replace('.', ',');

const FILMS = [
  { t: 'Horizonte Perdido', g: 'Ficção • 2h18', c: ['#ff6b3d', '#3a1c71'] },
  { t: 'A Última Maré', g: 'Drama • 1h56', c: ['#2bb3c0', '#0b2a4a'] },
  { t: 'Noite em Fortaleza', g: 'Suspense • 2h04', c: ['#f5c542', '#5a1a2b'] }
];

const TIMES = ['14:30', '17:00', '19:45', '22:10'];
const CINEMAS = [
  { id: 'iguatemi', name: 'UCI Kinoplex Iguatemi Bosque', neighborhood: 'Edson Queiroz' },
  { id: 'parangaba', name: 'UCI Shopping Parangaba', neighborhood: 'Parangaba' },
  { id: 'riomar-fortaleza', name: 'Cinépolis RioMar Fortaleza', neighborhood: 'Papicu' },
  { id: 'riomar-kennedy', name: 'Cinépolis RioMar Kennedy', neighborhood: 'Presidente Kennedy' },
  { id: 'joquei', name: 'Cinépolis Jóquei Fortaleza', neighborhood: 'North Shopping Jóquei' },
  { id: 'via-sul', name: 'Centerplex Via Sul Shopping', neighborhood: 'Sapiranga / Messejana' },
  { id: 'messejana', name: 'Centerplex Grand Shopping Messejana', neighborhood: 'Messejana' },
  { id: 'benfica', name: 'Cinemas Benfica', neighborhood: 'Shopping Benfica' }
];
const ROWS = 'ABCDEFGH';
const COLS = 12;
const FOOD = [
  ['Pipoca média', 19],
  ['Pipoca grande', 26],
  ['Refrigerante', 13],
  ['Combo casal', 52],
  ['Chocolate', 9]
];
const PRICE = { i: 36, m: 18 };
const DAYS = [0, 1, 2].map(i => {
  const d = new Date();
  d.setDate(d.getDate() + i);
  return d;
});
const dl = d => d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' });
const STEPS = ['Sessão', 'Poltronas', 'Ingressos', 'Bomboniere', 'Pagamento', 'Resumo'];

let S = {
  step: 0,
  film: null,
  cinema: null,
  day: 0,
  time: null,
  sel: [],
  act: null,
  type: {},
  food: {},
  pay: 'pix',
  view: 'seat',
  code: ''
};
let occ = new Set();

function calcOcc() {
  let a = ((S.film ?? 0) + 1) * 10000 + ((S.cinema ?? 0) + 1) * 1000 + S.day * 100 + (S.time || 0) * 10 + 7;
  const r = () => {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  occ = new Set();
  for (let i = 0; i < ROWS.length; i++) {
    for (let c = 0; c < COLS; c++) {
      if (r() < .32) occ.add(i + ',' + c);
    }
  }
}

const id = (r, c) => ROWS[r] + (c + 1);
const key = (r, c) => r + ',' + c;
const P = (r, c) => ({ x: (c - 5.5) * .95 + (c < 6 ? -.5 : .5), y: r * .28, z: 5 + r * 1.15 });

function M(r, c) {
  const p = P(r, c);
  const ey = p.y + 1.1;
  const h = (Math.atan2(5.5 - p.x, p.z) + Math.atan2(5.5 + p.x, p.z)) * 180 / Math.PI;
  const top = Math.atan((5.4 - ey) / p.z) * 180 / Math.PI;
  const dist = Math.hypot(p.x, p.z);
  let sc = 10 - Math.abs(h - 52) * .09 - Math.max(0, top - 28) * .12 - Math.abs(p.x) * .2;
  sc = Math.max(2, Math.min(9.9, sc));
  return { dist, h, fov: h / 120 * 100, top, sc, p };
}

function front(r, c) {
  return r > 0 && (occ.has(key(r - 1, c)) || (occ.has(key(r - 1, c - 1)) && c > 0) || occ.has(key(r - 1, c + 1)));
}

const parse = k => k.split(',').map(Number);

function best() {
  let b = null;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < COLS; c++) {
      const k = key(r, c);
      if (occ.has(k) || S.sel.includes(k)) continue;
      const s = M(r, c).sc - (front(r, c) ? 1 : 0);
      if (!b || s > b.s) b = { s, r, c, k };
    }
  }
  return b;
}

const total = () => {
  let t = 0;
  S.sel.forEach(k => t += PRICE[S.type[k] || 'i']);
  FOOD.forEach((f, i) => t += (S.food[i] || 0) * f[1]);
  return t;
};

/* ---------- 3D ---------- */
const host = $('host');
const ren = new THREE.WebGLRenderer({ antialias: true });
ren.setPixelRatio(Math.min(devicePixelRatio, 2));
host.prepend(ren.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x07060a);

const cam = new THREE.PerspectiveCamera(70, 1, .1, 80);
cam.rotation.order = 'YXZ';

scene.add(new THREE.AmbientLight(0x9a96b8, .85));
const pl = new THREE.PointLight(0xffffff, .8, 45);
pl.position.set(0, 5, 3);
scene.add(pl);

const L = (g, c) => new THREE.MeshLambertMaterial({ color: c });
const walls = new THREE.Group();
scene.add(walls);

[
  [-8, 4.5, 8, .2, 10, 26],
  [8, 4.5, 8, .2, 10, 26],
  [0, 4.5, 17, 16, 10, .2],
  [0, 9.5, 8, 16, .2, 26]
].forEach(a => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(a[3], a[4], a[5]), L(0, 0x231d33));
  m.position.set(a[0], a[1], a[2]);
  walls.add(m);
});

const floor = new THREE.Mesh(new THREE.BoxGeometry(16, .2, 26), L(0, 0x16121f));
floor.position.set(0, -.1, 8);
scene.add(floor);

const tex = document.createElement('canvas');
tex.width = 512;
tex.height = 216;
const tt = new THREE.CanvasTexture(tex);
const screen = new THREE.Mesh(new THREE.PlaneGeometry(11, 4.6), new THREE.MeshBasicMaterial({ map: tt }));
screen.position.set(0, 3.3, 0);
scene.add(screen);

const frame = new THREE.Mesh(new THREE.BoxGeometry(11.4, 5, .1), L(0, 0x050505));
frame.position.set(0, 3.3, -.08);
scene.add(frame);

function drawScreen() {
  const f = FILMS[S.film];
  const x = tex.getContext('2d');
  const g = x.createLinearGradient(0, 0, 512, 216);
  g.addColorStop(0, f.c[0]);
  g.addColorStop(1, f.c[1]);
  x.fillStyle = g;
  x.fillRect(0, 0, 512, 216);
  x.fillStyle = '#fff';
  x.textAlign = 'center';
  x.font = 'bold 40px sans-serif';
  x.fillText(f.t.toUpperCase(), 256, 115);
  x.font = '18px sans-serif';
  x.globalAlpha = .8;
  x.fillText(f.g, 256, 150);
  tt.needsUpdate = true;
}

const mats = {};
const figs = {};

for (let r = 0; r < 8; r++) {
  const p0 = P(r, 0);
  const H = p0.y + .5;
  const st = new THREE.Mesh(new THREE.BoxGeometry(15, H, 1.15), L(0, 0x1d1829));
  st.position.set(0, p0.y - H / 2, p0.z);
  scene.add(st);

  for (let c = 0; c < COLS; c++) {
    const p = P(r, c);
    const m = new THREE.MeshLambertMaterial({ color: 0x8a2b3a });
    mats[key(r, c)] = m;
    const b = new THREE.Mesh(new THREE.BoxGeometry(.7, .4, .7), m);
    const k = new THREE.Mesh(new THREE.BoxGeometry(.7, .8, .12), m);
    b.position.set(p.x, p.y + .4, p.z);
    k.position.set(p.x, p.y + .9, p.z + .33);
    scene.add(b, k);
    const f = person(0x6a6478);
    f.position.set(p.x, p.y, p.z);
    scene.add(f);
    figs[key(r, c)] = f;
  }
}

function person(col) {
  const g = new THREE.Group();
  const m = L(0, col);
  const h = new THREE.Mesh(new THREE.SphereGeometry(.14, 12, 10), m);
  const t = new THREE.Mesh(new THREE.BoxGeometry(.4, .5, .25), m);
  h.position.set(0, 1.12, .05);
  t.position.set(0, .78, .1);
  g.add(h, t);
  return g;
}

const me = person(0xf5c542);
me.visible = false;
scene.add(me);

let yaw = 0;
let pit = 0;
let orb = .5;
let drag = null;

const cv = ren.domElement;
cv.onpointerdown = e => {
  drag = [e.clientX, e.clientY];
  cv.setPointerCapture(e.pointerId);
};
cv.onpointerup = () => drag = null;
cv.onpointermove = e => {
  if (!drag) return;
  const dx = e.clientX - drag[0];
  const dy = e.clientY - drag[1];
  drag = [e.clientX, e.clientY];
  if (S.view === 'seat') {
    yaw = Math.max(-1.6, Math.min(1.6, yaw - dx * .005));
    pit = Math.max(-.7, Math.min(.9, pit - dy * .004));
  } else {
    orb -= dx * .006;
  }
};

function rs() {
  const w = host.clientWidth;
  const h = host.clientHeight;
  if (!w || !h) return;
  ren.setSize(w, h, false);
  cam.aspect = w / h;
  cam.updateProjectionMatrix();
}

addEventListener('resize', rs);

function frame3() {
  requestAnimationFrame(frame3);
  if (S.step !== 1) return;
  const a = S.act ? parse(S.act) : null;
  const hide = S.view === 'room';
  walls.visible = !hide;
  if (S.view === 'seat' && a) {
    const p = P(a[0], a[1]);
    cam.position.set(p.x, p.y + 1.15, p.z);
    cam.rotation.set(pit, yaw, 0);
    cam.fov = 70;
  } else if (S.view === 'me' && a) {
    const p = P(a[0], a[1]);
    cam.fov = 60;
    cam.position.set(p.x + Math.sin(orb) * 3, p.y + 2.4, p.z + Math.cos(orb) * 3);
    cam.lookAt(p.x, p.y + 1, p.z);
  } else {
    cam.fov = 55;
    cam.position.set(Math.sin(orb) * 17, 9, 8 + Math.cos(orb) * 17);
    cam.lookAt(0, 2.2, 6);
  }
  cam.updateProjectionMatrix();
  ren.render(scene, cam);
}

function sync3() {
  for (const k in mats) {
    const o = occ.has(k);
    figs[k].visible = o;
    mats[k].color.set(
      o ? 0x403b4c : k === S.act ? 0x4cd98a : S.sel.includes(k) ? 0xf5c542 : 0x8a2b3a
    );
  }
  me.visible = S.view === 'me' && !!S.act;
  if (S.act) {
    const a = parse(S.act);
    const p = P(a[0], a[1]);
    me.position.set(p.x, p.y, p.z);
  }
}

/* ---------- Seat UI ---------- */
function renderMap() {
  let h = '';
  for (let r = 0; r < 8; r++) {
    h += `<div class="mr"><i>${ROWS[r]}</i>`;
    for (let c = 0; c < COLS; c++) {
      const k = key(r, c);
      const o = occ.has(k);
      const cl = o ? 'o' : k === S.act ? 'act' : S.sel.includes(k) ? 'sel' : '';
      h += (c == 6 ? '<span class="gap"></span>' : '') +
        `<button class="s ${cl}" ${o ? 'disabled' : ''} data-k="${k}" aria-label="Poltrona ${id(r, c)}">${c + 1}</button>`;
    }
    h += '</div>';
  }
  $('map').innerHTML = h;
  $('chips').innerHTML = S.sel.length
    ? S.sel.map(k => {
        const a = parse(k);
        return `<button class="chip ${k === S.act ? 'on' : ''}" data-c="${k}">${id(a[0], a[1])} · ver</button>`;
      }).join('')
    : '<span class="mu">Nenhuma poltrona escolhida ainda.</span>';
  $('vm').innerHTML = [
    ['seat', '👁 Do assento'],
    ['me', '🧍 Me ver'],
    ['room', '🏛 Sala inteira']
  ].map(v => `<button data-v="${v[0]}" class="${S.view === v[0] ? 'on' : ''}">${v[1]}</button>`).join('');
  $('hint').textContent = S.view === 'seat' ? 'Arraste para olhar ao redor' : 'Arraste para girar a câmera';
  renderInfo();
  sync3();
}

function renderInfo() {
  if (!S.act) {
    $('info').innerHTML = '<div class="card" style="margin-top:10px">Toque em uma poltrona livre para ver a sala do ponto de vista dela.</div>';
    return;
  }
  const a = parse(S.act);
  const m = M(a[0], a[1]);
  const w = [];
  if (front(a[0], a[1])) w.push('👤 Há alguém sentado logo à frente: parte da imagem pode ficar encoberta.');
  if (m.p.z < 7) w.push('Assento muito próximo da tela: você vai olhar bastante para cima.');
  if (Math.abs(m.p.x) > 3.6) w.push('Assento lateral: a imagem chega em ângulo.');
  let alt = '';
  if (w.length || m.sc < 6.5) {
    const b = best();
    if (b && b.s > m.sc) {
      alt = `<div class="warn good">Sugestão: a poltrona <b>${id(b.r, b.c)}</b> (nota ${M(b.r, b.c).sc.toFixed(1)}) tende a oferecer uma experiência melhor. <button class="btn sm" data-alt="${b.k}">Ver ${id(b.r, b.c)}</button></div>`;
    }
  }
  $('info').innerHTML = `<div class="card" style="margin-top:10px"><b>Poltrona ${id(a[0], a[1])}</b>
 <div class="met"><div><b>${m.dist.toFixed(1)} m</b><small>distância da tela</small></div><div><b>${m.fov.toFixed(0)}%</b><small>do campo de visão</small></div><div><b>${m.top.toFixed(0)}°</b><small>ângulo até o topo</small></div><div><b>${m.sc.toFixed(1)}</b><small>nota estimada</small></div></div>
 ${w.map(x => `<div class="warn">${x}</div>`).join('') || '<div class="warn good">Boa posição: sem alertas para este lugar.</div>'}${alt}</div>`;
}

function pick(k) {
  if (occ.has(k)) return;
  const i = S.sel.indexOf(k);
  if (i >= 0) {
    S.sel.splice(i, 1);
    S.act = S.sel.includes(S.act) ? S.act : S.sel[S.sel.length - 1] || null;
  } else {
    if (S.sel.length >= 6) {
      alert('Máximo de 6 poltronas por pedido.');
      return;
    }
    S.sel.push(k);
    S.act = k;
  }
  yaw = 0;
  pit = 0;
  renderMap();
  upd();
}

$('s1').onclick = e => {
  const t = e.target;
  if (t.dataset.k) pick(t.dataset.k);
  else if (t.dataset.c) {
    S.act = t.dataset.c;
    yaw = 0;
    pit = 0;
    renderMap();
  } else if (t.dataset.v) {
    S.view = t.dataset.v;
    renderMap();
  } else if (t.dataset.alt) {
    S.act = t.dataset.alt;
    if (!S.sel.includes(S.act) && S.sel.length < 6) S.sel.push(S.act);
    renderMap();
    upd();
  } else if (t.dataset.t) {
    $('sw').className = 'seatwrap t-' + t.dataset.t;
    document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b === t));
    rs();
  }
};

/* ---------- Steps ---------- */
function r0() {
  const hasFilm = S.film != null;
  $('s0').innerHTML = `<h2>Em cartaz hoje</h2><div class="films">${FILMS.map((f, i) => `<div class="film ${S.film === i ? 'on' : ''}" data-f="${i}" style="background:linear-gradient(145deg,${f.c[0]},${f.c[1]})"><h3>${f.t}</h3><small>${f.g}</small></div>`).join('')}</div>
 ${hasFilm ? `<h2 class="sec-title">Shopping em Fortaleza</h2><div class="row">${CINEMAS.map((c, i) => `<button class="chip cinema-chip ${S.cinema === i ? 'on' : ''}" data-m="${i}"><b>${c.name}</b><small>${c.neighborhood}</small></button>`).join('')}</div>
 <h2>Dia</h2><div class="row">${DAYS.map((d, i) => `<button class="chip ${S.day === i ? 'on' : ''}" data-d="${i}">${dl(d)}</button>`).join('')}</div>
 <h2>Horário</h2><div class="row">${TIMES.map((t, i) => `<button class="chip ${S.time === i ? 'on' : ''}" data-h="${i}">${t}</button>`).join('')}</div>` : '<p class="mu session-hint">Escolha um filme acima para selecionar o shopping em Fortaleza, o dia e o horário.</p>'}`;
}

$('s0').onclick = e => {
  const d = e.target.closest('[data-f],[data-m],[data-d],[data-h]');
  if (!d) return;
  if (d.dataset.f != null) S.film = +d.dataset.f;
  if (d.dataset.m != null) S.cinema = +d.dataset.m;
  if (d.dataset.d != null) S.day = +d.dataset.d;
  if (d.dataset.h != null) S.time = +d.dataset.h;
  S.sel = [];
  S.act = null;
  r0();
  upd();
};

function dyn() {
  const d = $('dyn');
  let h = '';
  const back = '<p><a href="#" data-go="1" style="color:var(--gd)">← Voltar à sala e trocar poltronas</a></p>';
  if (S.step === 2) {
    h = `<h2>Tipo de ingresso</h2>${back}<div class="card">${S.sel.map(k => {
      const a = parse(k);
      const t = S.type[k] || 'i';
      return `<div class="li"><span>Poltrona <b>${id(a[0], a[1])}</b></span><button class="chip ${t === 'i' ? 'on' : ''}" data-t="${k}|i">Inteira ${R(PRICE.i)}</button><button class="chip ${t === 'm' ? 'on' : ''}" data-t="${k}|m">Meia ${R(PRICE.m)}</button></div>`;
    }).join('')}</div>`;
  }
  if (S.step === 3) {
    h = `<h2>Bomboniere</h2>${back}<div class="card">${FOOD.map((f, i) => `<div class="li"><span>${f[0]}<br><small class="mu">${R(f[1])}</small></span><div class="qty"><button data-q="${i}|-1">−</button><b>${S.food[i] || 0}</b><button data-q="${i}|1">+</button></div></div>`).join('')}</div>`;
  }
  if (S.step === 4) {
    h = `<h2>Pagamento</h2>${back}<div class="card"><p class="mu" style="margin-top:0">Ambiente de demonstração: nenhum pagamento real é feito.</p><div class="row"><button class="chip ${S.pay === 'pix' ? 'on' : ''}" data-p="pix">Pix</button><button class="chip ${S.pay === 'card' ? 'on' : ''}" data-p="card">Cartão</button></div>${S.pay === 'card' ? '<input type="text" placeholder="Nome no cartão"><input type="text" placeholder="Número (simulado)" inputmode="numeric">' : '<p>Um QR Code fictício seria exibido aqui. Toque em “Pagar” para simular a confirmação.</p>'}<p style="margin-bottom:0">Total: <b>${R(total())}</b></p></div>`;
  }
  if (S.step === 5) {
    const f = FILMS[S.film];
    const c = CINEMAS[S.cinema];
    h = `<div class="ok">🎟️</div><h2 style="text-align:center">Compra confirmada!</h2><div class="card"><p style="margin-top:0"><b>${f.t}</b><br>${c.name} (${c.neighborhood})<br>${dl(DAYS[S.day])} às ${TIMES[S.time]} · Sala 3</p>${S.sel.map(k => {
      const a = parse(k);
      return `<div class="li"><span>Poltrona ${id(a[0], a[1])} · ${S.type[k] === 'm' ? 'Meia' : 'Inteira'}</span><b>${R(PRICE[S.type[k] || 'i'])}</b></div>`;
    }).join('')}${FOOD.map((x, i) => S.food[i] ? `<div class="li"><span>${S.food[i]}× ${x[0]}</span><b>${R(S.food[i] * x[1])}</b></div>` : '').join('')}<div class="li"><span><b>Total</b> (${S.pay === 'pix' ? 'Pix' : 'Cartão'})</span><b>${R(total())}</b></div><p class="mu" style="margin-bottom:0">Pedido ${S.code} · protótipo, sem cobrança real.</p></div>`;
  }
  d.innerHTML = h;
}

$('dyn').onclick = e => {
  const t = e.target;
  const ds = t.dataset;
  if (t.dataset.go || t.closest('[data-go]')) {
    e.preventDefault();
    go(1);
  } else if (ds.t) {
    const [k, v] = ds.t.split('|');
    S.type[k] = v;
    dyn();
    upd();
  } else if (ds.q) {
    const [i, n] = ds.q.split('|');
    S.food[i] = Math.max(0, (S.food[i] || 0) + +n);
    dyn();
    upd();
  } else if (ds.p) {
    S.pay = ds.p;
    dyn();
  }
};

function go(n) {
  S.step = n;
  ['s0', 's1', 'dyn'].forEach(x => $(x).classList.add('hide'));
  $(n === 0 ? 's0' : n === 1 ? 's1' : 'dyn').classList.remove('hide');
  if (n === 1) {
    calcOcc();
    if (!S.sel.length) {}
    S.sel = S.sel.filter(k => !occ.has(k));
    if (!S.sel.includes(S.act)) S.act = S.sel[0] || null;
    drawScreen();
    renderMap();
    setTimeout(rs, 0);
  }
  if (n >= 2) dyn();
  upd();
  scrollTo(0, 0);
}

function upd() {
  const sessionReady = S.film != null && S.cinema != null && S.time != null;
  $('nav').innerHTML = STEPS.map((s, i) => `<button class="${S.step === i ? 'on' : ''}" data-n="${i}" ${(i > S.step && !(i === 1 && sessionReady)) || S.step === 5 ? 'disabled' : ''}>${i + 1}. ${s}</button>`).join('');
  $('bt').textContent = R(total());
  $('bb').style.visibility = S.step === 0 || S.step === 5 ? 'hidden' : 'visible';
  const L = ['Escolher poltronas', 'Ingressos', 'Bomboniere', 'Pagamento', 'Pagar (simulado)', 'Novo pedido'];
  $('bn').textContent = S.step === 0 ? L[0] : S.step === 1 ? 'Continuar' : S.step === 4 ? L[4] : S.step === 5 ? L[5] : 'Continuar';
  $('bn').disabled = (S.step === 0 && !sessionReady) || (S.step === 1 && !S.sel.length);
}

$('nav').onclick = e => {
  const n = e.target.dataset.n;
  if (n != null && !e.target.disabled) go(+n);
};
$('bb').onclick = () => go(S.step - 1);
$('bn').onclick = () => {
  if (S.step === 4) S.code = 'CV' + Math.random().toString(36).slice(2, 8).toUpperCase();
  if (S.step === 5) {
    S = {
      step: 0,
      film: null,
      cinema: null,
      day: 0,
      time: null,
      sel: [],
      act: null,
      type: {},
      food: {},
      pay: 'pix',
      view: 'seat',
      code: ''
    };
    r0();
    go(0);
  } else {
    go(S.step + 1);
  }
};

r0();
upd();
frame3();
