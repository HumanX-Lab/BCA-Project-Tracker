/* Isometric figure: how the host talks to every device.
   Drawn with the Anatomy kit (assets/vendor/anatomy, MIT). Content comes from window.BCA_SITE.comm. */
import * as k from '../vendor/anatomy/iso-kit.mjs';

const C = (window.BCA_SITE || {}).comm;
const box = document.getElementById('commFig');
if (C && box) build();

function build() {
  const W = 860, H = 520;
  const PLATE = { x: -172, y: -152, w: 344, d: 304, r: 8 };
  const P = k.fitProjection([...k.boxCorners(PLATE, -16, 0), [-118, 82, 160], [100, -95, 120], [-30, -75, 122]], W, H, { pad: 34, azimuth: 45 });
  const at = (p) => k.iso(p, P);
  const S = (paths, style) => k.solidSvg(paths, style);
  const L = (d, style) => k.lineSvg(d, style);
  const D = (pts, style) => k.dotsSvg(pts, style);
  const slab = (plan, z, h, style = {}, bevel = 0.6) => S(k.slabOf({ r: 1.5, ...plan }, z, h, P, 4, bevel), { tone: 'mid', ...style });
  const cyl = (x, y, r, z, h, style = {}) => S(k.cylinder(x, y, r, z, h, P, 28), { tone: 'mid', ...style });
  const depth = (x, y) => k.depthOf([x, y, 0], P);
  const poly = (pts) => k.pathOf(pts.map(at));

  /* ---------- bench ---------- */
  const bench = [];
  bench.push(`<path class="iso-halo" d="${k.haloOf(PLATE, -16, 10, P)}"/>`);
  k.corners(PLATE, 20).sort((a, b) => depth(a[0], a[1]) - depth(b[0], b[1])).forEach(([x, y]) => bench.push(cyl(x, y, 7, -16, 6, { tone: 'lo' })));
  bench.push(S(k.slabOf(PLATE, -10, 10, P, 8, 1.4), { tone: 'mid' }));
  bench.push(L(k.planOutline(k.insetPlan(PLATE, 6), 0, P), { tone: 'faint' }));
  bench.push(D(k.corners(PLATE, 12).map(([x, y]) => at([x, y, 0])), { size: 0.7 }));
  const ruler = k.topTicks(-150, 150, 6, 5, 143, 0, [2.2, 4], P);
  bench.push(L(ruler.minor, { tone: 'faint' }), L(ruler.major, { tone: 'lo' }));

  /* ---------- cables on the bench (host -> switch -> device) ---------- */
  const HOSTLEG = [[118, 0, 0.4], [105, 0, 0.4], [105, 37, 0.4], [92, 37, 0.4]];
  const ROUTE = {
    aod: [[70, 50, 0.4], [-72, 50, 0.4], [-72, 50, 118], [-90, 56, 126]],
    arm: [[70, 24, 0.4], [-100, 24, 0.4], [-100, -44, 0.4], [-111, -44, 0.4], [-111, -44, 12]],
    cam: [[70, 32, 0.4], [-50, 32, 0.4], [-50, 10, 0.4], [-50, 10, 5]],
    flex: [[81, 20, 0.4], [81, -45, 0.4], [81, -45, 7]],
    imager: [[75, 54, 0.4], [75, 125, 0.4], [10, 125, 0.4], [10, 125, 8]],
  };
  /* Claude -> MCP server -> host: its own cable, listed from the host end like the others */
  const CLAUDE = [[142, 10, 8], [146, 10, 0.4], [146, 94, 0.4], [104, 94, 0.4], [104, 111, 0.4], [116, 117, 0.4], [128, 117, 0.4]];
  const full = (id) => (id === 'claude' ? CLAUDE : [...HOSTLEG, ...ROUTE[id]]);
  const IDS = ['claude', ...Object.keys(ROUTE)];
  const flat = (pts) => pts.filter((p) => p[2] < 1);
  const cables = IDS.map((id) =>
    `<g class="comm-cable" data-link="${id}"><path class="iso-line comm-wire" d="${poly(flat(full(id)))}"/><path class="iso-line comm-flow" data-flow d="${poly(flat(full(id)))}"/></g>`).join('');
  const trunk = `<path class="iso-line" data-tone="mid" d="${poly(HOSTLEG)}"/>`;

  /* ---------- objects ---------- */
  const objs = [];
  const add = (id, cx, cy, parts, link) => objs.push({ key: depth(cx, cy), svg: `<g class="comm-dev" data-dev="${id}"${link ? ` data-link="${link}" tabindex="0" role="button" aria-label="${id}"` : ''}>${parts.join('')}</g>` });

  /* incubator with the AOD on top */
  (() => {
    const B = { x: -160, y: 40, w: 84, d: 84, r: 2 }, h = 118, o = [];
    o.push(`<path class="iso-halo" d="${k.haloOf(B, 0, 4, P)}"/>`);
    o.push(slab(B, 0, 6, { tone: 'lo' }));
    o.push(slab(k.insetPlan({ ...B, r: 2 }, 1), 6, h - 6, {}, 1.2));
    /* outer door on the +x face: frame, window, handle, hinges */
    const fx = B.x + B.w - 1;
    const face = (y0, y1, z0, z1) => poly([[fx, y0, z0], [fx, y1, z0], [fx, y1, z1], [fx, y0, z1], [fx, y0, z0]]);
    o.push(L(face(46, 118, 12, 112), { tone: 'lo' }), L(face(58, 106, 34, 96), { tone: 'faint' }), L(face(62, 102, 38, 92), { tone: 'faint' }));
    o.push(L(poly([[fx, 112, 50], [fx, 112, 78]]), { tone: 'hi' }));
    o.push(D([[fx, 48, 24], [fx, 48, 100]].map(at), { size: 0.8 }));
    /* control panel on the +y face */
    const fy = B.y + B.d - 1;
    o.push(L(poly([[-150, fy, 96], [-124, fy, 96], [-124, fy, 108], [-150, fy, 108], [-150, fy, 96]]), { tone: 'lo' }));
    o.push(D([[-146, fy, 90], [-140, fy, 90], [-134, fy, 90]].map(at), { size: 0.6, tone: 'hi' }));
    /* AOD: rail, motor, push rod, door bracket, controller */
    o.push(slab({ x: -150, y: 50, w: 70, d: 8, r: 1 }, h, 4, { tone: 'mid' }));
    o.push(slab({ x: -150, y: 62, w: 24, d: 16, r: 2 }, h, 13, { tone: 'hi' }));
    o.push(slab({ x: -126, y: 67, w: 46, d: 6, r: 1 }, h + 4, 4, { tone: 'hi', crease: 'none' }));
    o.push(cyl(-80, 70, 3.2, h, 10, { tone: 'hi' }));
    o.push(slab({ x: -112, y: 46, w: 28, d: 20, r: 2 }, h + 4, 8, { tone: 'hi' }));
    o.push(D([[-106, 52, h + 12], [-100, 52, h + 12], [-94, 52, h + 12]].map(at), { size: 0.6, tone: 'hi' }));
    o.push(`<path class="iso-line comm-wire comm-riser" data-link="aod" d="${poly(ROUTE.aod.slice(1))}"/>`);
    add('incubator', B.x + B.w / 2, B.y + B.d / 2, o, 'aod');
  })();

  /* arm control box */
  (() => {
    const B = { x: -165, y: -62, w: 54, d: 36, r: 2 }, o = [];
    o.push(`<path class="iso-halo" d="${k.haloOf(B, 0, 3, P)}"/>`);
    o.push(slab(B, 0, 28, {}, 1));
    o.push(L(k.planOutline(k.insetPlan(B, 4), 28, P), { tone: 'faint' }));
    const fx = B.x + B.w;
    o.push(L([8, 12, 16, 20].map((z) => poly([[fx, -56, z], [fx, -40, z]])).join(''), { tone: 'faint' }));
    o.push(D([[fx, -33, 21], [fx, -33, 15]].map(at), { size: 0.8, tone: 'hi' }));
    const fy = B.y + B.d;
    o.push(D([[-158, fy, 20], [-152, fy, 20], [-146, fy, 20]].map(at), { size: 0.6, tone: 'hi' }));
    add('ctrl', B.x + B.w / 2, B.y + B.d / 2, o, 'arm');
  })();

  /* robot arm with gripper, wrist camera, nest and plate */
  (() => {
    const o = [], bx = -30, by = -75;
    o.push(`<path class="iso-line" data-tone="mid" d="${poly([[-111, -50, 0.4], [-90, -50, 0.4], [-90, -75, 0.4], [-50, -75, 0.4]])}"/>`);
    o.push(`<path class="iso-halo" d="${k.haloOf({ x: bx - 20, y: by - 20, w: 40, d: 40, r: 20 }, 0, 2, P)}"/>`);
    o.push(cyl(bx, by, 20, 0, 8, { tone: 'mid' }));
    o.push(D([0, 1, 2, 3, 4, 5].map((i) => at([bx + 16 * Math.cos(i * 1.047), by + 16 * Math.sin(i * 1.047), 8])), { size: 0.6 }));
    o.push(cyl(bx, by, 12, 8, 52, { tone: 'mid', crease: 'none' }));
    o.push(L([24, 42].map((z) => k.sideArc(bx, by, 12, z, P, 16)).join(''), { tone: 'faint' }));
    o.push(cyl(bx, by, 14, 60, 15, { tone: 'mid' }));
    /* nest and plate under the gripper */
    o.push(slab({ x: 1, y: -33, w: 42, d: 32, r: 2 }, 0, 5, { tone: 'mid' }));
    o.push(slab({ x: 4, y: -30, w: 36, d: 26, r: 1.5 }, 5, 4, { tone: 'hi' }));
    o.push(D(k.dotGrid(8.5, -26, 6, 4, 5.4, 9, P), { size: 0.5, tone: 'mid' }));
    /* upper arm, elbow, gripper, wrist, wrist camera, forearm */
    o.push(slab({ x: bx - 7, y: by - 7, w: 14, d: 72, r: 6 }, 75, 12, { tone: 'mid' }, 1));
    o.push(cyl(bx, by + 58, 10, 70, 22, { tone: 'mid' }));
    o.push(slab({ x: 12, y: -25, w: 4, d: 16, r: 0.6 }, 15, 23, { tone: 'hi' }, 0.3));
    o.push(slab({ x: 28, y: -25, w: 4, d: 16, r: 0.6 }, 15, 23, { tone: 'hi' }, 0.3));
    o.push(slab({ x: 11, y: -26, w: 22, d: 18, r: 2 }, 38, 12, { tone: 'mid' }));
    o.push(cyl(22, -17, 7, 50, 42, { tone: 'mid', crease: 'none' }));
    o.push(L(k.sideArc(22, -17, 7, 64, P, 14), { tone: 'faint' }));
    o.push(slab({ x: 30, y: -22, w: 9, d: 10, r: 1 }, 60, 8, { tone: 'hi' }));
    o.push(D([at([39, -17, 64])], { size: 0.9, tone: 'hi' }));
    o.push(slab({ x: bx - 6, y: -23, w: 64, d: 12, r: 6 }, 92, 10, { tone: 'mid' }, 1));
    o.push(D([at([bx, -17, 102]), at([22, -17, 102])], { size: 0.8 }));
    add('arm', -10, -45, o, 'arm');
  })();

  /* fixed camera on a post */
  (() => {
    const o = [], cx = -50, cy = 6;
    o.push(cyl(cx, cy, 5, 0, 2.4, { tone: 'lo' }));
    o.push(cyl(cx, cy, 2, 2.4, 66, { tone: 'mid', crease: 'none' }));
    o.push(slab({ x: cx - 6, y: cy - 2, w: 12, d: 13, r: 1.5 }, 68, 9, { tone: 'hi' }));
    o.push(D([at([cx, cy + 11, 72.5])], { size: 1, tone: 'hi' }));
    add('cam', cx, cy, o, 'cam');
  })();

  /* Opentrons Flex: base, deck labware, posts, gantry, top frame */
  (() => {
    const B = { x: 50, y: -145, w: 105, d: 100, r: 3 }, o = [], top = 96;
    o.push(`<path class="iso-halo" d="${k.haloOf(B, 0, 4, P)}"/>`);
    o.push(slab({ ...B, r: 3 }, 0, 12, {}, 1));
    o.push(L(k.planOutline(k.insetPlan({ ...B, r: 3 }, 7), 12, P), { tone: 'faint' }));
    const post = (x, y) => slab({ x, y, w: 6, d: 6, r: 1 }, 12, top - 12, { tone: 'mid', crease: 'none' }, 0.3);
    o.push(post(B.x, B.y));
    o.push(slab({ x: B.x + 6, y: B.y, w: B.w - 12, d: 3, r: 0.5 }, 12, top - 12, { tone: 'lo' }, 0.2));
    o.push(post(B.x + B.w - 6, B.y), post(B.x, B.y + B.d - 6));
    [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]].sort((a, b) => (a[0] + a[1]) - (b[0] + b[1])).forEach(([i, j], n) => {
      const plan = { x: B.x + 14 + i * 28, y: B.y + 18 + j * 34, w: 22, d: 28, r: 1.2 };
      o.push(slab(plan, 12, n % 3 === 0 ? 9 : 5, { tone: n === 4 ? 'hi' : 'mid' }, 0.4));
      o.push(D(k.dotGrid(plan.x + 4, plan.y + 5, 4, 4, 4.8, n % 3 === 0 ? 21 : 17, P), { size: 0.4, tone: 'lo' }));
    });
    o.push(slab({ x: B.x + 6, y: B.y + 44, w: B.w - 12, d: 7, r: 1 }, 74, 7, { tone: 'mid' }, 0.4));
    o.push(slab({ x: B.x + 52, y: B.y + 42, w: 14, d: 12, r: 1.5 }, 54, 27, { tone: 'hi' }, 0.5));
    o.push(cyl(B.x + 59, B.y + 48, 1.4, 40, 14, { tone: 'hi', crease: 'none' }));
    o.push(post(B.x + B.w - 6, B.y + B.d - 6));
    [{ x: B.x, y: B.y, w: B.w, d: 6 }, { x: B.x, y: B.y, w: 6, d: B.d }, { x: B.x + B.w - 6, y: B.y, w: 6, d: B.d }, { x: B.x, y: B.y + B.d - 6, w: B.w, d: 6 }]
      .forEach((plan) => o.push(slab({ ...plan, r: 1 }, top, 7, { tone: 'mid' }, 0.5)));
    o.push(D([[B.x + B.w, B.y + 70, 6], [B.x + B.w, B.y + 78, 6]].map(at), { size: 0.7, tone: 'hi' }));
    add('flex', B.x + B.w / 2, B.y + B.d / 2, o, 'flex');
  })();

  /* cell imager with its tray out */
  (() => {
    const B = { x: -70, y: 80, w: 80, d: 58, r: 3 }, o = [];
    o.push(`<path class="iso-halo" d="${k.haloOf(B, 0, 4, P)}"/>`);
    o.push(slab(B, 0, 34, {}, 1.2));
    o.push(L(k.planOutline(k.insetPlan(B, 6), 34, P), { tone: 'faint' }));
    const fx = B.x + B.w;
    o.push(L(poly([[fx, 92, 10], [fx, 128, 10], [fx, 128, 20], [fx, 92, 20], [fx, 92, 10]]), { tone: 'lo' }));
    o.push(slab({ x: fx, y: 95, w: 28, d: 30, r: 1.5 }, 12, 3, { tone: 'mid' }, 0.3));
    o.push(slab({ x: fx + 3, y: 98, w: 22, d: 24, r: 1.2 }, 15, 3.5, { tone: 'hi' }, 0.3));
    o.push(D(k.dotGrid(fx + 6.5, 101.5, 4, 4, 5, 18.5, P), { size: 0.4, tone: 'mid' }));
    o.push(D([[fx, 86, 27], [fx, 86, 22]].map(at), { size: 0.7, tone: 'hi' }));
    add('imager', B.x + B.w / 2, B.y + B.d / 2, o, 'imager');
  })();

  /* MCP server: a small box between Claude and the host */
  (() => {
    const B = { x: 92, y: 100, w: 24, d: 22, r: 2 }, o = [];
    o.push(`<path class="iso-halo" d="${k.haloOf(B, 0, 3, P)}"/>`);
    o.push(slab(B, 0, 15, { tone: 'hi' }, 0.8));
    o.push(L(k.planOutline(k.insetPlan(B, 3), 15, P), { tone: 'faint' }));
    const fx = B.x + B.w;
    o.push(L([5, 8, 11].map((z) => poly([[fx, 104, z], [fx, 114, z]])).join(''), { tone: 'lo' }));
    o.push(D([[fx, 118, 11], [fx, 118, 7]].map(at), { size: 0.7, tone: 'hi', pulse: true }));
    add('mcp', B.x + B.w / 2, B.y + B.d / 2, o, 'claude');
  })();

  /* Claude: the laptop where a person types the request */
  (() => {
    const B = { x: 128, y: 104, w: 34, d: 26, r: 2 }, o = [];
    o.push(`<path class="iso-halo" d="${k.haloOf(B, 0, 2, P)}"/>`);
    o.push(slab({ x: 128, y: 104, w: 3, d: 26, r: 0.8 }, 2, 23, { tone: 'hi', lit: true }, 0.4));
    const sx = 131;
    o.push(L(poly([[sx, 106.5, 5], [sx, 127.5, 5], [sx, 127.5, 23], [sx, 106.5, 23], [sx, 106.5, 5]]), { tone: 'mid' }));
    o.push(`<g class="comm-screen">${[20, 16.5, 13, 9.5].map((z, i) => `<path class="iso-line" data-tone="hi" data-row="${i}" d="${poly([[sx, 109, z], [sx, 109 + [14, 9, 16, 6][i], z]])}"/>`).join('')}</g>`);
    o.push(slab(B, 0, 2, { tone: 'mid', lit: true }, 0.3));
    o.push(D(k.dotGrid(137, 108, 5, 6, 3.4, 2, P), { size: 0.4, tone: 'mid' }));
    o.push(L(k.planOutline({ x: 154, y: 111, w: 6, d: 12, r: 1 }, 2, P), { tone: 'lo' }));
    add('claude', B.x + B.w / 2, B.y + B.d / 2, o, 'claude');
  })();

  /* network switch */
  (() => {
    const B = { x: 70, y: 20, w: 22, d: 34, r: 1.5 }, o = [];
    o.push(slab(B, 0, 6, { tone: 'mid' }, 0.5));
    o.push(D([24, 29, 34, 39, 44, 49].map((y) => at([92, y, 3])), { size: 0.55, tone: 'hi', pulse: true }));
    o.push(L(k.planOutline(k.insetPlan(B, 3), 6, P), { tone: 'faint' }));
    add('switch', 81, 37, o);
  })();

  /* host PC: tower, monitor, keyboard (the lit subject) */
  (() => {
    const o = [], T = { x: 118, y: -25, w: 24, d: 46, r: 2 };
    o.push(`<path class="iso-halo" d="${k.haloOf(T, 0, 4, P)}"/>`);
    o.push(slab(T, 0, 50, { tone: 'hi', lit: true }, 1));
    const fx = T.x + T.w;
    o.push(L([10, 14, 18, 22].map((z) => poly([[fx, -19, z], [fx, 15, z]])).join(''), { tone: 'mid' }));
    o.push(D([[fx, -17, 42], [fx, -11, 42]].map(at), { size: 0.8, tone: 'hi', pulse: true }));
    o.push(L(poly([[fx, -2, 38], [fx, 15, 38], [fx, 15, 45], [fx, -2, 45], [fx, -2, 38]]), { tone: 'mid' }));
    o.push(cyl(110, 63, 8, 0, 2, { tone: 'mid', lit: true }));
    o.push(cyl(110, 63, 2, 2, 14, { tone: 'mid', crease: 'none', lit: true }));
    o.push(slab({ x: 108, y: 36, w: 4, d: 54, r: 1 }, 14, 36, { tone: 'hi', lit: true }, 0.5));
    const sx = 112;
    o.push(L(poly([[sx, 39, 17], [sx, 87, 17], [sx, 87, 47], [sx, 39, 47], [sx, 39, 17]]), { tone: 'mid' }));
    o.push(`<g class="comm-screen">${[42, 37, 32, 27, 22].map((z, i) => `<path class="iso-line" data-tone="hi" data-row="${i}" d="${poly([[sx, 43, z], [sx, 43 + [30, 22, 34, 18, 26][i], z]])}"/>`).join('')}</g>`);
    o.push(slab({ x: 124, y: 44, w: 16, d: 40, r: 1.5 }, 0, 2.2, { tone: 'mid', lit: true }, 0.3));
    o.push(D(k.dotGrid(127, 48, 4, 9, 3.6, 2.2, P), { size: 0.4, tone: 'mid' }));
    add('host', 125, 30, o);
  })();

  objs.sort((a, b) => a.key - b.key);

  /* ---------- labels ---------- */
  const LAB = [
    ['Incubator + AOD', [-118, 82, 152], 'aod'], ['Arm control box', [-165, -26, 42], 'arm'], ['Robot arm', [-30, -75, 116], 'arm'],
    ['Camera', [-34, 14, 84], 'cam'], ['Opentrons Flex', [102, -95, 118], 'flex'], ['Cell imager', [-30, 109, 48], 'imager'], ['Host PC', [130, -2, 66], null], ['MCP server', [88, 122, 30], 'claude'], ['Claude', [166, 108, 40], 'claude'],
  ];
  const labels = LAB.map(([t, p, link]) => { const [x, y] = at(p); return `<text class="comm-lab"${link ? ` data-link="${link}"` : ' data-host'} x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle">${t}</text>`; }).join('');

  const pulses = `<circle class="comm-pulse" id="commPulse" r="4.2" cx="-20" cy="-20"/><circle class="comm-pulse-ring" id="commRing" r="7" cx="-20" cy="-20"/>`;
  const svg = k.figureSvg({ width: W, height: H, label: 'Isometric drawing of the workcell: the host PC is wired to the AOD, the arm, the cameras, the Flex and the imager', body: [bench.join(''), cables, trunk, objs.map((o) => o.svg).join(''), labels, pulses] });

  box.innerHTML = k.plateHtml({
    fig: 'Fig 1', title: 'Claude, MCP server, host, devices', hint: 'Click a device', readout: '',
    body: `<div class="iso-stage comm-stage">${svg}</div>`,
  });

  /* ---------- tabs, detail, rule, notes ---------- */
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const ST = { vendor: ['Standard interface of the device', 'ok'], ours: ['We build this link', 'ours'], tbc: ['To be confirmed', 'tbc'], sim: ['In use with the simulation today', 'ok'] };
  document.getElementById('commIntro').textContent = C.intro;
  const tabs = document.getElementById('commTabs');
  tabs.innerHTML = C.links.map((l, i) => `<button type="button" class="chip comm-tab" role="tab" data-link="${l.id}"><span class="comm-num">${i + 1}</span>${esc(l.name)}</button>`).join('');
  document.getElementById('commRule').innerHTML = C.rule.map((r) => `<li><b>${esc(r.t)}.</b> ${esc(r.d)}</li>`).join('');
  document.getElementById('commNotes').innerHTML = C.notes.map((r) => `<li><b>${esc(r.t)}.</b> ${esc(r.d)}</li>`).join('');
  document.getElementById('commNotesN').textContent = C.notes.length + ' notes';
  const cmds = C.commands || [];
  document.getElementById('commCmdN').textContent = cmds.length + ' commands';
  document.getElementById('commCmdBody').innerHTML =
    '<table><thead><tr><th>You say to Claude, for example</th><th>Claude calls</th><th>What the host does</th></tr></thead><tbody>' +
    cmds.map((c) => `<tr><td>“${esc(c.say)}”</td><td><code>${esc(c.tool)}</code></td><td>${esc(c.does)}</td></tr>`).join('') + '</tbody></table>' +
    '<ul>' + (C.commandRules || []).map((r) => `<li>${esc(r)}</li>`).join('') + '</ul>';
  const detail = document.getElementById('commDetail');
  const readout = box.querySelector('[data-readout]');
  const stage = box.querySelector('.comm-stage');
  const svgEl = box.querySelector('svg');
  const pulse = svgEl.querySelector('#commPulse'), ring = svgEl.querySelector('#commRing');

  /* path of each link in screen space, for the travelling pulse */
  const PATHS = {};
  IDS.forEach((id) => {
    const pts = full(id).map(at), len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    PATHS[id] = { pts, len, total: len[len.length - 1] };
  });
  const pointAt = (id, t) => {
    const p = PATHS[id], want = t * p.total; let i = 1;
    while (i < p.pts.length - 1 && p.len[i] < want) i++;
    const f = (want - p.len[i - 1]) / ((p.len[i] - p.len[i - 1]) || 1);
    return [p.pts[i - 1][0] + (p.pts[i][0] - p.pts[i - 1][0]) * f, p.pts[i - 1][1] + (p.pts[i][1] - p.pts[i - 1][1]) * f];
  };

  let cur = null, phase = 0, clock = 0, last = 0, frame = 0, visible = false, touring = true, idle = 0;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const OUT = 1.5, HOLD = 0.7, BACK = 1.5, REST = 1.5, CYCLE = OUT + HOLD + BACK + REST;

  function select(id, fromUser) {
    if (fromUser) { touring = false; clearTimeout(idle); idle = setTimeout(() => { touring = !still.matches; }, 20000); }
    if (cur === id) { if (fromUser) clock = 0; return; }
    cur = id; clock = 0;
    const l = C.links.find((x) => x.id === id);
    svgEl.querySelectorAll('[data-link]').forEach((n) => n.classList.toggle('on', n.getAttribute('data-link') === id));
    tabs.querySelectorAll('button').forEach((b) => { const on = b.getAttribute('data-link') === id; b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
    const st = ST[l.status] || ST.tbc;
    detail.innerHTML = `<div class="comm-dh"><b>${esc(l.name)}</b><span class="comm-st ${st[1]}">${st[0]}</span></div>` +
      `<dl><div><dt>Link</dt><dd>${esc(l.link)}</dd></div><div><dt>${esc((l.lab || [])[0] || 'Host sends')}</dt><dd>${esc(l.sends)}</dd></div><div><dt>${esc((l.lab || [])[1] || 'Device answers')}</dt><dd>${esc(l.answers)}</dd></div><div><dt>${esc((l.lab || [])[2] || 'If it fails')}</dt><dd>${esc(l.fail)}</dd></div></dl>`;
    draw();
  }

  function draw() {
    const l = C.links.find((x) => x.id === cur); if (!l) return;
    let t = clock % CYCLE, text, pos = null, back = false;
    const fromDevice = l.id === 'cam' || l.id === 'claude';   /* cameras and Claude speak first */
    if (t < OUT) { const u = t / OUT, e = u * u * (3 - 2 * u); pos = pointAt(cur, fromDevice ? 1 - e : e); text = l.say[0]; back = l.id === 'cam'; }
    else if (t < OUT + HOLD) { text = l.say[0]; }
    else if (t < OUT + HOLD + BACK) { const u = (t - OUT - HOLD) / BACK, e = u * u * (3 - 2 * u); if (!fromDevice) pos = pointAt(cur, 1 - e); else if (l.id === 'claude') pos = pointAt(cur, e); text = l.say[1]; back = true; }
    else { text = l.id === 'claude' ? l.say[1] : l.say[1] + ' → check passed'; }
    if (still.matches) { pos = null; text = l.say[0] + ' / ' + l.say[1]; }
    if (pos) { pulse.setAttribute('cx', pos[0].toFixed(1)); pulse.setAttribute('cy', pos[1].toFixed(1)); ring.setAttribute('cx', pos[0].toFixed(1)); ring.setAttribute('cy', pos[1].toFixed(1)); }
    pulse.style.opacity = pos ? 1 : 0; ring.style.opacity = pos ? 0.5 : 0;
    pulse.classList.toggle('back', back); ring.classList.toggle('back', back);
    if (readout.textContent !== text) readout.textContent = text;
  }

  function tick(now) {
    const dt = last ? Math.min((now - last) / 1000, 1 / 20) : 1 / 60; last = now;
    clock += dt;
    if (touring && clock >= CYCLE) { const i = C.links.findIndex((x) => x.id === cur); select(C.links[(i + 1) % C.links.length].id, false); }
    draw();
    frame = visible && !still.matches ? requestAnimationFrame(tick) : 0;
  }
  const run = () => { if (!frame && visible && !still.matches) { last = 0; frame = requestAnimationFrame(tick); } };
  new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; if (visible) run(); }, { rootMargin: '100px 0px' }).observe(stage);

  tabs.addEventListener('click', (e) => { const b = e.target.closest('button[data-link]'); if (b) { select(b.getAttribute('data-link'), true); run(); } });
  const pick = (e) => { const g = e.target.closest('.comm-dev[data-link], .comm-lab[data-link]'); if (g) { select(g.getAttribute('data-link'), true); run(); } };
  svgEl.addEventListener('click', pick);
  svgEl.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e); } });
  if (still.matches) touring = false;
  select(C.links[0].id, false);
}
