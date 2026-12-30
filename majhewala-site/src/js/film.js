(function () {
'use strict';
const LOGO_PATHS = {"width": 624, "height": 602, "hex": [[[0.27138, -0.33083], [0.27669, -0.32958], [0.46257, -0.23981], [0.47897, -0.23057], [0.47917, 0.22917], [0.47754, 0.23395], [0.01067, 0.46099], [-3e-05, 0.46472], [-0.00426, 0.46419], [-0.47791, 0.23432], [-0.47917, 0.22917], [-0.47859, -0.23019], [-0.27389, -0.32993], [-0.26976, -0.3264], [-0.23453, -0.25586], [-0.2347, -0.25233], [-0.378, -0.18089], [-0.37748, 0.18517], [0.0, 0.36824], [0.37658, 0.18587], [0.37821, 0.18109], [0.378, -0.18089], [0.23473, -0.2523]]], "M": [[[-0.11145, -0.23806], [-0.01445, -0.23876], [-0.01179, -0.23821], [-0.00979, -0.2354], [-0.00962, 0.27404], [-0.01019, 0.27827], [-0.013, 0.28027], [-0.02406, 0.27887], [-0.04164, 0.27882], [-0.06873, 0.27547], [-0.09117, 0.27066], [-0.09701, 0.26723], [-0.09615, 0.26122], [-0.09673, -0.06638], [-0.09813, -0.06603], [-0.10041, -0.06195], [-0.14959, 0.06676], [-0.1592, 0.0908], [-0.16148, 0.09378], [-0.24414, -0.08278], [-0.24624, -0.08403], [-0.25265, -0.07156], [-0.26104, -0.0479], [-0.26425, -0.03348], [-0.266, -0.01921], [-0.266, 0.00959], [-0.25944, 0.04309], [-0.25265, 0.06195], [-0.24464, 0.07797], [-0.22453, 0.11075], [-0.22438, 0.18267], [-0.22594, 0.18913], [-0.22599, 0.20991], [-0.22759, 0.21277], [-0.26883, 0.18069], [-0.28243, 0.16704], [-0.30394, 0.14047], [-0.32477, 0.10522], [-0.33439, 0.08599], [-0.3424, 0.06355], [-0.34758, 0.0447], [-0.35254, 0.0128], [-0.35254, -0.02241], [-0.34598, -0.05912], [-0.34117, -0.07835], [-0.32317, -0.11964], [-0.30394, -0.15009], [-0.28563, -0.17345], [-0.26961, -0.18948], [-0.25038, -0.2055], [-0.22794, -0.22313], [-0.22506, -0.22361], [-0.17253, -0.11273], [-0.16399, -0.09708], [-0.16081, -0.10311]]], "W": [[[0.01197, -0.23803], [0.09295, -0.23878], [0.09595, -0.23858], [0.09756, -0.23698], [0.09831, 0.05354], [0.10041, 0.05073], [0.14158, -0.05554], [0.16186, -0.10377], [0.16451, -0.10041], [0.24412, 0.07159], [0.24642, 0.07454], [0.24945, 0.06996], [0.25906, 0.04592], [0.26425, 0.02386], [0.266, 0.01119], [0.266, -0.02401], [0.26265, -0.0447], [0.25265, -0.07317], [0.22471, -0.12179], [0.22594, -0.12663], [0.22654, -0.22343], [0.23275, -0.21993], [0.26562, -0.19351], [0.29204, -0.16704], [0.31355, -0.13727], [0.32635, -0.11481], [0.33599, -0.0924], [0.34758, -0.05431], [0.35256, -0.02404], [0.35254, 0.016], [0.35079, 0.02867], [0.34277, 0.06232], [0.33439, 0.08599], [0.32156, 0.11323], [0.30554, 0.13887], [0.29685, 0.15102], [0.27441, 0.17506], [0.22954, 0.21191], [0.22509, 0.21241], [0.16719, 0.09082], [0.16597, 0.08889], [0.16416, 0.08889], [0.09773, 0.2676], [0.09117, 0.27066], [0.06713, 0.27547], [0.016, 0.28203], [0.01197, 0.2813], [0.01122, 0.27724]]], "crown": [[[-0.02026, -0.4818], [0.01865, -0.4818], [0.04685, -0.46352], [0.07249, -0.44268], [0.09332, -0.42345], [0.09435, -0.42002], [0.0933, -0.41792], [0.07893, -0.40505], [0.07212, -0.39583], [0.06748, -0.38123], [0.06748, -0.37197], [0.07106, -0.36273], [0.07975, -0.35059], [0.09513, -0.34032], [0.11396, -0.33351], [0.1266, -0.33173], [0.141, -0.33176], [0.15207, -0.33351], [0.16772, -0.33869], [0.17986, -0.34578], [0.18948, -0.35539], [0.19694, -0.36877], [0.19854, -0.37518], [0.19869, -0.38459], [0.19411, -0.40209], [0.19712, -0.40545], [0.20568, -0.40971], [0.21812, -0.41329], [0.25018, -0.4197], [0.2813, -0.41912], [0.28188, -0.41524], [0.2799, -0.4092], [0.20067, -0.24484], [0.19709, -0.24361], [0.15385, -0.24359], [0.14423, -0.24519], [-0.15545, -0.24519], [-0.16349, -0.24361], [-0.19391, -0.24359], [-0.19814, -0.24417], [-0.2007, -0.24642], [-0.26868, -0.38517], [-0.28308, -0.41559], [-0.2824, -0.41862], [-0.27882, -0.41985], [-0.25018, -0.4197], [-0.22293, -0.41489], [-0.19767, -0.4065], [-0.19464, -0.40472], [-0.19396, -0.40224], [-0.19854, -0.38765], [-0.19854, -0.37678], [-0.19494, -0.36436], [-0.18147, -0.34738], [-0.17413, -0.3419], [-0.16451, -0.33709], [-0.15367, -0.33351], [-0.14406, -0.33191], [-0.12823, -0.33176], [-0.10755, -0.33511], [-0.08869, -0.3435], [-0.08136, -0.34898], [-0.07109, -0.36115], [-0.06748, -0.37197], [-0.06748, -0.38444], [-0.07267, -0.39689], [-0.07923, -0.40635], [-0.09225, -0.41737], [-0.0938, -0.42107], [-0.04845, -0.46191], [-0.03683, -0.47113]], [[-0.00463, -0.45656], [-0.02351, -0.44979], [-0.03243, -0.44268], [-0.03683, -0.43427], [-0.03668, -0.42646], [-0.0331, -0.41882], [-0.02349, -0.41081], [-0.00944, -0.40562], [0.00145, -0.40405], [0.01104, -0.40562], [0.02186, -0.40923], [0.02762, -0.41309], [0.03468, -0.42045], [0.03686, -0.42949], [0.03668, -0.43572], [0.03471, -0.44015], [0.02602, -0.44909], [0.01868, -0.45297], [0.00463, -0.45656]], [[-0.00463, -0.30271], [-0.01868, -0.29753], [-0.02349, -0.29272], [-0.02547, -0.28829], [-0.02547, -0.28223], [-0.02121, -0.27527], [-0.01227, -0.26978], [-0.00478, -0.26765], [0.00784, -0.2678], [0.018, -0.27206], [0.02281, -0.27687], [0.02547, -0.28223], [0.02547, -0.28829], [0.02281, -0.29364], [0.01868, -0.29753], [0.00746, -0.30233]], [[-0.13925, -0.2963], [-0.14744, -0.29327], [-0.15102, -0.29044], [-0.1535, -0.28526], [-0.15169, -0.281], [-0.14849, -0.27779], [-0.14085, -0.27421], [-0.13159, -0.27421], [-0.12715, -0.27619], [-0.12077, -0.28263], [-0.12077, -0.28789], [-0.12462, -0.29204], [-0.12876, -0.29432], [-0.13479, -0.2963]], [[0.13479, -0.2963], [0.12718, -0.2943], [0.12302, -0.29044], [0.12054, -0.28526], [0.12235, -0.281], [0.12555, -0.27779], [0.13319, -0.27421], [0.14085, -0.27421], [0.14686, -0.27622], [0.15327, -0.28263], [0.15327, -0.28628], [0.14686, -0.2943]]]};

// --- Math & Easing ---
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const remap = (x, a, b) => clamp((x - a) / (b - a));
const smoothstep = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const smootherstep = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
const easeInCubic = (t) => Math.pow(clamp(t), 3);
const easeInOutCubic = (t) => { t = clamp(t); return t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2; };
const easeOutExpo = (t) => { t = clamp(t); return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); };
const easeInOutQuart = (t) => { t = clamp(t); return t < 0.5 ? 8*t*t*t*t : 1 - Math.pow(-2*t + 2, 4) / 2; };
const easeOutBack = (t, s = 1.1) => { t = clamp(t); const u = t - 1; return 1 + (s + 1) * u * u * u + s * u * u; };

function mulberry32(seed) {
  let a = seed >>> 0;
  return function() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// --- 3D Perspective Camera ---
class Camera3D {
  constructor(eye, target, fovDeg, w, h, roll = 0) {
    this.w = w; this.h = h;
    this.eye = eye;
    const f = this.norm([target[0]-eye[0], target[1]-eye[1], target[2]-eye[2]]);
    const up = [Math.sin(roll), Math.cos(roll), 0];
    const r = this.norm(this.cross(f, up));
    const u = this.cross(r, f);
    this.f = f; this.r = r; this.u = u;
    this.focal = (h * 0.5) / Math.tan((fovDeg * Math.PI / 180) * 0.5);
  }
  norm(v) {
    const l = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0]/l, v[1]/l, v[2]/l];
  }
  cross(a, b) {
    return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  }
  toCam(p) {
    const dx = p[0] - this.eye[0];
    const dy = p[1] - this.eye[1];
    const dz = p[2] - this.eye[2];
    return [
      dx*this.r[0] + dy*this.r[1] + dz*this.r[2],
      dx*this.u[0] + dy*this.u[1] + dz*this.u[2],
      dx*this.f[0] + dy*this.f[1] + dz*this.f[2],
    ];
  }
  project(p) {
    const c = this.toCam(p);
    if (c[2] <= 0.35) return null;
    const s = this.focal / c[2];
    return [this.w * 0.5 + c[0] * s, this.h * 0.5 - c[1] * s, c[2], s];
  }
  projectSegment(p1, p2) {
    let c1 = this.toCam(p1);
    let c2 = this.toCam(p2);
    const near = 0.45;
    if (c1[2] < near && c2[2] < near) return null;
    if (c1[2] < near) {
      const k = (near - c1[2]) / (c2[2] - c1[2]);
      c1 = [lerp(c1[0], c2[0], k), lerp(c1[1], c2[1], k), near];
    } else if (c2[2] < near) {
      const k = (near - c2[2]) / (c1[2] - c2[2]);
      c2 = [lerp(c2[0], c1[0], k), lerp(c2[1], c1[1], k), near];
    }
    const s1 = this.focal / c1[2], s2 = this.focal / c2[2];
    return [
      this.w*0.5 + c1[0]*s1, this.h*0.5 - c1[1]*s1, c1[2],
      this.w*0.5 + c2[0]*s2, this.h*0.5 - c2[1]*s2, c2[2],
    ];
  }
}

// --- Polyline Resampling ---
function resampleLoop(pts, n, closed = true) {
  const src = closed ? [...pts, pts[0]] : pts;
  const dists = [0];
  let total = 0;
  for (let i = 1; i < src.length; i++) {
    total += Math.hypot(src[i][0] - src[i-1][0], src[i][1] - src[i-1][1]);
    dists.push(total);
  }
  const out = [];
  for (let k = 0; k < n; k++) {
    const target = (k / (closed ? n : Math.max(1, n - 1))) * total;
    let i = 0;
    while (i < dists.length - 2 && dists[i + 1] < target) i++;
    const segLen = dists[i + 1] - dists[i] || 1e-6;
    const f = (target - dists[i]) / segLen;
    out.push([lerp(src[i][0], src[i+1][0], f), lerp(src[i][1], src[i+1][1], f)]);
  }
  return out;
}

function resamplePolyline3D(pts, n) {
  const dists = [0];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    total += Math.hypot(pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1], pts[i][2]-pts[i-1][2]);
    dists.push(total);
  }
  const out = [];
  for (let k = 0; k < n; k++) {
    const target = (k / Math.max(1, n - 1)) * total;
    let i = 0;
    while (i < dists.length - 2 && dists[i + 1] < target) i++;
    const segLen = dists[i + 1] - dists[i] || 1e-6;
    const f = (target - dists[i]) / segLen;
    out.push([
      lerp(pts[i][0], pts[i+1][0], f),
      lerp(pts[i][1], pts[i+1][1], f),
      lerp(pts[i][2], pts[i+1][2], f),
    ]);
  }
  return out;
}

// --- 3D North American Semi-Truck (Sculpted Dark-Glass Faces + Luminous Edges) ---
function buildSemiTruck3D() {
  const lines = [];
  const faces = []; // translucent dark-glass panels for 3D mass & clean occlusion!
  const add = (pts, group, color = 'white', width = 2.0, order = 0) => {
    lines.push({ pts, group, color, width, order });
  };
  const addSym = (pts, group, color = 'white', width = 2.0, order = 0) => {
    add(pts, group, color, width, order);
    add(pts.map(([x,y,z]) => [-x, y, z]), group, color, width, order);
  };
  const addFace = (pts, shade = 0.78, order = 0.25) => faces.push({ pts, shade, order });
  const addFaceSym = (pts, shade = 0.78, order = 0.25) => {
    addFace(pts, shade, order);
    addFace(pts.map(([x,y,z]) => [-x, y, z]).reverse(), shade, order);
  };

  // --- Sculpted Dark-Glass Faces (occlude back wireframe for unmistakable 3D form!) ---
  const tz1 = -1.25, tz2 = -13.6, ty1 = 1.28, ty2 = 4.20, tx = 1.28;
  // Trailer body panels
  addFace([[-tx,ty1,tz1],[-tx,ty2,tz1],[tx,ty2,tz1],[tx,ty1,tz1]], 0.80, 0.38); // front bulkhead
  addFace([[-tx,ty2,tz1],[-tx,ty2,tz2],[tx,ty2,tz2],[tx,ty2,tz1]], 0.72, 0.40); // roof
  addFaceSym([[tx,ty1,tz1],[tx,ty2,tz1],[tx,ty2,tz2],[tx,ty1,tz2]], 0.82, 0.40); // sides
  addFace([[-tx,ty1,tz2],[tx,ty1,tz2],[tx,ty2,tz2],[-tx,ty2,tz2]], 0.82, 0.42); // rear
  // Sleeper cab & fairing panels
  addFaceSym([[1.22,1.02,2.85],[1.22,2.48,2.85],[1.14,3.44,2.15],[1.22,4.18,-0.65],[1.22,1.02,-0.65]], 0.84, 0.22);
  addFace([[-1.16,2.48,2.85],[1.16,2.48,2.85],[1.14,3.44,2.15],[-1.14,3.44,2.15]], 0.65, 0.18); // windshield glass
  addFace([[-1.14,3.44,2.15],[1.14,3.44,2.15],[1.22,4.18,-0.65],[-1.22,4.18,-0.65]], 0.76, 0.24); // roof fairing
  // Hood & front grille
  addFace([[-0.82,0.95,5.58],[0.82,0.95,5.58],[0.82,2.20,5.45],[-0.82,2.20,5.45]], 0.86, 0.08);
  addFace([[-0.82,2.20,5.45],[0.82,2.20,5.45],[1.16,2.48,2.85],[-1.16,2.48,2.85]], 0.78, 0.12);
  addFaceSym([[0.82,0.95,5.58],[1.22,1.02,2.85],[1.16,2.48,2.85],[0.82,2.20,5.45]], 0.82, 0.12);

  // --- Luminous Wireframe Structural Lines ---
  // 1. Front Bumper & Aero Hood
  add([[-1.24,0.46,5.48],[-1.28,0.46,5.68],[1.28,0.46,5.68],[1.24,0.46,5.48]], 'cab', 'white', 2.4, 0.02);
  add([[-1.24,0.92,5.48],[-1.28,0.92,5.68],[1.28,0.92,5.68],[1.24,0.92,5.48]], 'cab', 'white', 2.4, 0.03);
  addSym([[1.28,0.46,5.68],[1.28,0.92,5.68]], 'cab', 'white', 2.0, 0.04);

  // Front Radiator Grille + Horizontal Bars
  add([[-0.82,0.95,5.58],[-0.82,2.20,5.45],[0.82,2.20,5.45],[0.82,0.95,5.58],[-0.82,0.95,5.58]], 'grille', 'white', 2.6, 0.05);
  for (let i = 1; i <= 4; i++) {
    const f = i / 5;
    add([[-0.76, lerp(0.95, 2.20, f), lerp(5.58, 5.45, f)], [0.76, lerp(0.95, 2.20, f), lerp(5.58, 5.45, f)]], 'grille', 'crimson', 1.9, 0.06 + i * 0.01);
  }
  // Headlight housings
  addSym([[0.88,1.02,5.52],[1.23,1.02,5.42],[1.23,1.34,5.38],[0.88,1.34,5.48],[0.88,1.02,5.52]], 'headlight', 'warm', 2.5, 0.08);

  // Sculpted Aero Hood & Fenders
  addSym([[0.82,2.20,5.45],[0.94,2.38,4.15],[1.16,2.48,2.85]], 'cab', 'white', 2.5, 0.10);
  add([[0.0,2.24,5.46],[0.0,2.42,4.15],[0.0,2.52,2.85]], 'cab', 'crimson', 1.8, 0.11);
  addSym([
    [1.24,0.92,5.40],[1.26,1.52,5.05],[1.26,1.88,4.55],
    [1.26,1.92,3.95],[1.24,1.62,3.45],[1.22,1.02,3.10]
  ], 'cab', 'white', 2.2, 0.13);
  addSym([[1.22,1.02,3.10],[1.22,2.48,2.85]], 'cab', 'white', 2.0, 0.15);

  // 2. Windshield, Sleeper Cab & Aero Roof Fairing
  add([[-1.16,2.48,2.85],[0.0,2.52,2.95],[1.16,2.48,2.85]], 'cab', 'white', 2.3, 0.16);
  add([[-1.14,3.44,2.15],[0.0,3.48,2.25],[1.14,3.44,2.15]], 'cab', 'white', 2.3, 0.18);
  addSym([[1.16,2.48,2.85],[1.14,3.44,2.15]], 'cab', 'white', 2.3, 0.19);
  add([[0.0,2.52,2.95],[0.0,3.48,2.25]], 'cab', 'white', 1.5, 0.20);

  addSym([[1.22,1.02,2.85],[1.22,1.02,-0.65]], 'cab', 'white', 2.4, 0.21);
  addSym([[1.14,3.44,2.15],[1.18,3.96,0.90],[1.22,4.18,-0.65]], 'cab', 'crimson', 2.6, 0.23);
  add([[-1.22,4.18,-0.65],[1.22,4.18,-0.65]], 'cab', 'crimson', 2.3, 0.25);
  addSym([[1.22,1.02,-0.65],[1.22,4.18,-0.65]], 'cab', 'white', 2.2, 0.26);
  addSym([[1.22,2.48,2.75],[1.22,3.34,2.10],[1.22,3.34,1.15],[1.22,2.48,1.15],[1.22,2.48,2.75]], 'cab', 'white', 1.5, 0.27);
  addSym([[1.22,1.05,1.15],[1.22,2.48,1.15]], 'cab', 'white', 1.4, 0.28);

  // Side Mirrors, Twin Chrome Exhaust Stacks, Fuel Tanks
  addSym([[1.20,2.62,2.52],[1.52,2.62,2.48],[1.52,3.15,2.48],[1.20,3.12,2.48]], 'cab', 'white', 1.6, 0.29);
  addSym([[1.32,1.10,-0.55],[1.32,4.35,-0.55],[1.38,4.48,-0.70]], 'cab', 'crimson', 2.3, 0.30);
  addSym([[1.18,0.58,2.05],[1.18,0.58,0.35],[1.18,1.00,0.35],[1.18,1.00,2.05],[1.18,0.58,2.05]], 'cab', 'white', 1.8, 0.31);

  // 3. 53' Dry-Van Trailer
  addSym([[tx, ty2, tz1], [tx, ty2, tz2]], 'trailer', 'crimson', 2.6, 0.35);
  addSym([[tx, ty1, tz1], [tx, ty1, tz2]], 'trailer', 'white', 2.4, 0.37);
  add([[-tx,ty1,tz1],[-tx,ty2,tz1],[tx,ty2,tz1],[tx,ty1,tz1],[-tx,ty1,tz1]], 'trailer', 'white', 2.2, 0.39);
  add([[-tx,ty1,tz2],[-tx,ty2,tz2],[tx,ty2,tz2],[tx,ty1,tz2],[-tx,ty1,tz2]], 'trailer', 'crimson', 2.2, 0.43);
  for (let i = 1; i <= 5; i++) {
    const z = lerp(tz1, tz2, i / 6);
    addSym([[tx, ty1, z], [tx, ty2, z]], 'trailer', 'white', 1.15, 0.39 + i * 0.014);
  }
  addSym([[tx, 0.62, -3.0], [tx, 0.62, -10.2], [tx, ty1, -10.2], [tx, ty1, -3.0]], 'trailer', 'crimson', 1.6, 0.45);

  // Authentic Cab Roof Amber Clearance Lights (5 dots across windshield top) & Trailer Marker Lights
  const markers = [
    [-0.95, 3.55, 2.12, 'warm'], [-0.36, 3.59, 2.18, 'warm'], [0.0, 3.60, 2.20, 'warm'],
    [ 0.36, 3.59, 2.18, 'warm'], [ 0.95, 3.55, 2.12, 'warm'],
    // Trailer top & bottom corner markers
    [tx, ty2, tz1, 'warm'], [-tx, ty2, tz1, 'warm'],
    [tx, ty2, tz2, 'crimson'], [-tx, ty2, tz2, 'crimson'],
    [tx, ty1, -7.4, 'warm'], [-tx, ty1, -7.4, 'warm'],
  ];

  // 4. Spinning Wheels
  const wheels = [
    { x:  1.18, y: 0.54, z:  4.25, r: 0.54 },
    { x: -1.18, y: 0.54, z:  4.25, r: 0.54 },
    { x:  1.18, y: 0.54, z: -0.20, r: 0.54 },
    { x: -1.18, y: 0.54, z: -0.20, r: 0.54 },
    { x:  1.18, y: 0.54, z: -1.55, r: 0.54 },
    { x: -1.18, y: 0.54, z: -1.55, r: 0.54 },
    { x:  1.20, y: 0.54, z: -11.05, r: 0.54 },
    { x: -1.20, y: 0.54, z: -11.05, r: 0.54 },
    { x:  1.20, y: 0.54, z: -12.40, r: 0.54 },
    { x: -1.20, y: 0.54, z: -12.40, r: 0.54 },
  ];

  // 5. Aerodynamic Airflow Light Ribbons
  const wind = [
    [[0.0, 2.55, 6.2], [0.0, 2.68, 4.0], [0.0, 3.68, 2.1], [0.0, 4.40, -0.5], [0.0, 4.44, -7.2], [0.0, 4.38, -13.8]],
    [[1.46, 1.85, 5.8], [1.50, 2.28, 3.0], [1.50, 2.88, -1.0], [1.50, 2.88, -13.2]],
    [[-1.46, 1.85, 5.8], [-1.50, 2.28, 3.0], [-1.50, 2.88, -1.0], [-1.50, 2.88, -13.2]],
  ];

  return { lines, faces, wheels, wind, markers };
}

// --- Scene State ---
let canvas, ctx, glowCanvas, glowCtx, bloomA, bloomACtx, bloomB, bloomBCtx, studioCanvas, studioCtx;
let W = 1920, H = 1080, DPR = 1;
let ROAD_CLOCK = null;
let HOLD_TRUCK = 0;
let CORRIDOR = 0;
let logoImg = null;
const TRUCK = buildSemiTruck3D();

const rand = mulberry32(20261229);
const DUST = Array.from({ length: 42 }, () => ({
  x: (rand() - 0.5) * 2.2,
  y: (rand() - 0.5) * 1.4,
  z: 0.2 + rand() * 0.8,
  r: 1.0 + rand() * 2.8,
  vx: (rand() - 0.5) * 0.04,
  vy: -0.01 - rand() * 0.03,
  phase: rand() * Math.PI * 2,
}));

const CROWN_SPARKS = Array.from({ length: 130 }, () => {
  const ang = (rand() - 0.5) * Math.PI * 1.65 - Math.PI * 0.5;
  const speed = 180 + rand() * 720;
  return {
    ox: (rand() - 0.5) * 0.50,
    oy: -0.26 + (rand() - 0.5) * 0.06,
    vx: Math.cos(ang) * speed,
    vy: Math.sin(ang) * speed - 70,
    life: 0.45 + rand() * 0.72,
    size: 1.6 + rand() * 3.4,
    isRed: rand() < 0.62,
  };
});

// Precompute studio background once at init (fast & ultra-clean!)
function renderStudioBackdrop(sctx, w, h, lockup) {
  const sc = w / 1920;
  const grad = sctx.createRadialGradient(
    lockup.logoCx, lockup.logoCy * 0.94, 0,
    lockup.logoCx, lockup.logoCy * 0.94, Math.hypot(w, h) * 0.68
  );
  grad.addColorStop(0.0, '#FFFFFF');
  grad.addColorStop(0.38, '#F7FAFD');
  grad.addColorStop(0.74, '#E7EEF6');
  grad.addColorStop(1.0, '#D3DFEC');
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, w, h);

  // Subtle architectural hexagonal light-lines echoing the MW logo at ultra-low opacity
  sctx.save();
  sctx.strokeStyle = 'rgba(15, 23, 42, 0.032)';
  sctx.lineWidth = Math.max(1, 1.5 * sc);
  for (const rMul of [0.68, 0.92, 1.18]) {
    const r = lockup.logoSize * rMul;
    sctx.beginPath();
    for (let i = 0; i <= 6; i++) {
      const a = (-90 + i * 60) * Math.PI / 180;
      const x = lockup.logoCx + Math.cos(a) * r;
      const y = lockup.logoCy + Math.sin(a) * r;
      if (i === 0) sctx.moveTo(x, y); else sctx.lineTo(x, y);
    }
    sctx.stroke();
  }
  sctx.restore();

  // Soft studio cyclorama floor plane
  const horizY = h * 0.725;
  const floorGrad = sctx.createLinearGradient(0, horizY, 0, h);
  floorGrad.addColorStop(0, 'rgba(195, 209, 226, 0.24)');
  floorGrad.addColorStop(0.22, 'rgba(232, 239, 247, 0.12)');
  floorGrad.addColorStop(1, 'rgba(186, 202, 221, 0.34)');
  sctx.fillStyle = floorGrad;
  sctx.fillRect(0, horizY, w, h - horizY);

  // Subtle luminous studio horizon line
  const hlGrad = sctx.createLinearGradient(w * 0.12, horizY, w * 0.88, horizY);
  hlGrad.addColorStop(0, 'rgba(148, 163, 184, 0)');
  hlGrad.addColorStop(0.5, 'rgba(148, 163, 184, 0.30)');
  hlGrad.addColorStop(1, 'rgba(148, 163, 184, 0)');
  sctx.fillStyle = hlGrad;
  sctx.fillRect(w * 0.12, horizY, w * 0.76, Math.max(1, 1.5 * sc));

  // Whisper of warm crimson halo behind the crown
  const crHalo = sctx.createRadialGradient(
    lockup.logoCx, lockup.logoCy - lockup.logoSize * 0.35, 0,
    lockup.logoCx, lockup.logoCy - lockup.logoSize * 0.35, lockup.logoSize * 0.48
  );
  crHalo.addColorStop(0, 'rgba(220, 38, 38, 0.065)');
  crHalo.addColorStop(1, 'rgba(220, 38, 38, 0)');
  sctx.fillStyle = crHalo;
  sctx.fillRect(0, 0, w, h);
}

// Build choreographed morph ribbons (all 3D sources strictly in front of camera!)
function buildMorphRibbons(w, h) {
  const portrait = h > w * 1.05;
  const logoSize = portrait ? Math.min(w * 0.78, h * 0.40) : h * 0.555;
  const logoCx = w * 0.5;
  const logoCy = portrait ? h * 0.36 : h * 0.425;
  const toScreen = ([nx, ny]) => [logoCx + nx * logoSize, logoCy + ny * logoSize];

  const ribbons = [];
  const PTS = 36;

  function addLoopTargets(loop, count, targetGroup, staggerBase) {
    const dense = resampleLoop(loop, count * (PTS - 1), true);
    for (let i = 0; i < count; i++) {
      const slice = [];
      for (let k = 0; k < PTS; k++) {
        slice.push(toScreen(dense[(i * (PTS - 1) + k) % dense.length]));
      }
      ribbons.push({ target: slice, targetGroup, stagger: staggerBase + (i / count) * 0.14 });
    }
  }

  addLoopTargets(LOGO_PATHS.hex[0], 10, 'hex', 0.0);
  addLoopTargets(LOGO_PATHS.M[0], 8, 'M', 0.09);
  addLoopTargets(LOGO_PATHS.W[0], 8, 'W', 0.09);

  // Spatially match each logo ribbon to the closest, best-oriented 3D truck/road path at morph onset!
  const refCam = getCamera(5.55);
  const allSources = [
    [[-4.2, 0.02, 5.5], [-4.2, 0.02, -3.5], [-4.2, 0.02, -13.5]],
    [[ 4.2, 0.02, 5.5], [ 4.2, 0.02, -3.5], [ 4.2, 0.02, -13.5]],
    ...TRUCK.lines.map(l => l.pts),
    ...TRUCK.wind,
  ].map(pts => {
    const res = resamplePolyline3D(pts, PTS);
    const proj = res.map(p => refCam.project(p) || [w*0.5, h*0.5, 10]);
    const cx = proj.reduce((a, p) => a + p[0], 0) / proj.length;
    const cy = proj.reduce((a, p) => a + p[1], 0) / proj.length;
    return { res, proj, cx, cy, used: 0 };
  });

  // Sort ribbons cleanly by target group (hex outer first, then M left, then W right)
  for (let i = 0; i < ribbons.length; i++) {
    const r = ribbons[i];
    const tcx = r.target.reduce((a, p) => a + p[0], 0) / r.target.length;
    const tcy = r.target.reduce((a, p) => a + p[1], 0) / r.target.length;

    // Pick nearest unused (or least-used) source path to minimize crossings!
    let best = allSources[0], bestScore = Infinity;
    for (const src of allSources) {
      const dist = Math.hypot(src.cx - tcx, src.cy - tcy) + src.used * (w * 0.14);
      if (dist < bestScore) { bestScore = dist; best = src; }
    }
    best.used++;

    // Align endpoint direction so the ribbon never flips/twists 180 degrees mid-flight!
    const p0 = best.proj[0], p1 = best.proj[PTS - 1];
    const t0 = r.target[0], t1 = r.target[PTS - 1];
    const dNormal = Math.hypot(p0[0]-t0[0], p0[1]-t0[1]) + Math.hypot(p1[0]-t1[0], p1[1]-t1[1]);
    const dFlip   = Math.hypot(p0[0]-t1[0], p0[1]-t1[1]) + Math.hypot(p1[0]-t0[0], p1[1]-t0[1]);
    r.src3d = dFlip < dNormal ? [...best.res].reverse() : best.res;

    // Gentle outward laminar arc (away from logo center, never tangling inward!)
    const dx = tcx - logoCx, dy = tcy - logoCy;
    const dl = Math.hypot(dx, dy) || 1;
    const arcMag = (r.targetGroup === 'hex' ? 0.048 : 0.026) * h;
    r.swirl = [(dx / dl) * arcMag, (dy / dl) * arcMag];

    // Stagger cleanly: outer hexagon sweeps in first (0.00-0.14), then M & W weave in smoothly (0.14-0.30)
    const angNorm = (Math.atan2(dy, dx) + Math.PI) / (2 * Math.PI);
    r.stagger = r.targetGroup === 'hex' ? angNorm * 0.14 : 0.14 + angNorm * 0.14;
  }
  return { ribbons, logoSize, logoCx, logoCy };
}

let LOCKUP = null;

const imgPromise = new Promise((resolve, reject) => {
  const im = new Image();
  im.onload = () => { logoImg = im; resolve(); };
  im.onerror = reject;
  im.src = '/images/logo-cutout.png';
});

Promise.all([imgPromise, document.fonts.ready]).then(() => {
  window.sceneReady = true;
});

function fitCanvas(c, w, h, dpr) {
  c.width = Math.max(1, Math.round(w * dpr));
  c.height = Math.max(1, Math.round(h * dpr));
}

window.initScene = function(target, w, h, dpr) {
  W = w; H = h;
  DPR = dpr || 1;
  canvas = target || document.getElementById('stage') || document.getElementById('ad-canvas');
  fitCanvas(canvas, W, H, DPR);
  ctx = canvas.getContext('2d', { alpha: false });
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

  glowCanvas = document.createElement('canvas');
  fitCanvas(glowCanvas, W, H, 1);
  glowCtx = glowCanvas.getContext('2d');
  glowCtx.setTransform(1, 0, 0, 1, 0, 0);

  const bloomScale = (W < 700 || H > W * 1.05) ? 0.32 : 0.42;
  bloomA = document.createElement('canvas');
  bloomA.width = Math.max(1, Math.round(W * bloomScale)); bloomA.height = Math.max(1, Math.round(H * bloomScale));
  bloomACtx = bloomA.getContext('2d');

  bloomB = document.createElement('canvas');
  bloomB.width = Math.max(1, Math.round(W * bloomScale * 0.5)); bloomB.height = Math.max(1, Math.round(H * bloomScale * 0.5));
  bloomBCtx = bloomB.getContext('2d');

  LOCKUP = buildMorphRibbons(W, H);

  studioCanvas = document.createElement('canvas');
  fitCanvas(studioCanvas, W, H, DPR);
  studioCtx = studioCanvas.getContext('2d');
  studioCtx.setTransform(DPR, 0, 0, DPR, 0, 0);
  renderStudioBackdrop(studioCtx, W, H, LOCKUP);
};

// --- Drawing Helpers ---
function strokeGlowingPath(gctx, pts, color, width, alpha = 1) {
  if (pts.length < 2 || alpha <= 0.004) return;
  gctx.save();
  gctx.lineCap = 'round';
  gctx.lineJoin = 'round';

  let outerCol, coreCol;
  if (color === 'crimson') {
    outerCol = `rgba(239, 43, 45, ${0.92 * alpha})`;
    coreCol = `rgba(255, 224, 218, ${0.96 * alpha})`;
  } else if (color === 'warm') {
    outerCol = `rgba(255, 178, 72, ${0.96 * alpha})`;
    coreCol = `rgba(255, 252, 238, ${1.0 * alpha})`;
  } else {
    outerCol = `rgba(165, 208, 255, ${0.76 * alpha})`;
    coreCol = `rgba(255, 255, 255, ${0.98 * alpha})`;
  }

  gctx.beginPath();
  gctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) gctx.lineTo(pts[i][0], pts[i][1]);

  gctx.strokeStyle = outerCol;
  gctx.lineWidth = Math.max(1.1, width * 1.55);
  gctx.stroke();

  gctx.strokeStyle = coreCol;
  gctx.lineWidth = Math.max(0.7, width * 0.72);
  gctx.stroke();
  gctx.restore();
}

function drawAnamorphicFlare(gctx, x, y, radius, alpha, color = 'crimson') {
  if (alpha <= 0.005) return;
  gctx.save();
  const g1 = gctx.createRadialGradient(x, y, 0, x, y, radius);
  if (color === 'crimson') {
    g1.addColorStop(0, `rgba(255,255,255,${alpha})`);
    g1.addColorStop(0.22, `rgba(255,145,125,${0.85*alpha})`);
    g1.addColorStop(0.55, `rgba(220,38,38,${0.35*alpha})`);
    g1.addColorStop(1, 'rgba(220,38,38,0)');
  } else if (color === 'warm') {
    g1.addColorStop(0, `rgba(255,255,255,${alpha})`);
    g1.addColorStop(0.25, `rgba(255,220,140,${0.82*alpha})`);
    g1.addColorStop(0.6, `rgba(255,150,40,${0.30*alpha})`);
    g1.addColorStop(1, 'rgba(255,150,40,0)');
  } else {
    g1.addColorStop(0, `rgba(255,255,255,${alpha})`);
    g1.addColorStop(0.28, `rgba(255,235,205,${0.72*alpha})`);
    g1.addColorStop(0.6, `rgba(130,185,255,${0.24*alpha})`);
    g1.addColorStop(1, 'rgba(130,185,255,0)');
  }
  gctx.fillStyle = g1;
  gctx.beginPath();
  gctx.arc(x, y, radius, 0, Math.PI * 2);
  gctx.fill();

  const streakW = radius * 6.8;
  const streakH = Math.max(2, radius * 0.13);
  const g2 = gctx.createLinearGradient(x - streakW, y, x + streakW, y);
  g2.addColorStop(0, 'rgba(255,80,70,0)');
  g2.addColorStop(0.35, color === 'crimson' ? `rgba(239,50,50,${0.40*alpha})` : `rgba(255,215,160,${0.36*alpha})`);
  g2.addColorStop(0.5, `rgba(255,255,255,${0.95*alpha})`);
  g2.addColorStop(0.65, color === 'crimson' ? `rgba(239,50,50,${0.40*alpha})` : `rgba(255,215,160,${0.36*alpha})`);
  g2.addColorStop(1, 'rgba(255,80,70,0)');
  gctx.fillStyle = g2;
  gctx.fillRect(x - streakW, y - streakH * 0.5, streakW * 2, streakH);
  gctx.restore();
}

function draw3DPolyline(gctx, cam, pts3d, color, width, alpha, progress = 1.0) {
  if (alpha <= 0.004 || progress <= 0.001) return;
  const totalSegs = pts3d.length - 1;
  const maxF = progress * totalSegs;
  const whole = Math.floor(maxF);
  const frac = maxF - whole;

  const drawPts = [];
  for (let i = 0; i <= Math.min(whole, totalSegs); i++) drawPts.push(pts3d[i]);
  if (whole < totalSegs && frac > 0.001) {
    const a = pts3d[whole], b = pts3d[whole + 1];
    drawPts.push([lerp(a[0], b[0], frac), lerp(a[1], b[1], frac), lerp(a[2], b[2], frac)]);
  }

  for (let i = 0; i < drawPts.length - 1; i++) {
    const seg = cam.projectSegment(drawPts[i], drawPts[i + 1]);
    if (!seg) continue;
    const avgZ = (seg[2] + seg[5]) * 0.5;
    const depthFade = clamp(1.38 - avgZ / 45, 0.14, 1.0);
    const pxW = width * clamp(11.5 / avgZ, 0.55, 2.15) * (W / 1920);
    strokeGlowingPath(gctx, [[seg[0], seg[1]], [seg[3], seg[4]]], color, pxW, alpha * depthFade);
  }
  if (progress > 0.02 && progress < 0.99 && drawPts.length > 0) {
    const tip = cam.project(drawPts[drawPts.length - 1]);
    if (tip) {
      drawAnamorphicFlare(gctx, tip[0], tip[1], 13 * (W/1920), alpha * 0.88, color === 'crimson' ? 'crimson' : 'white');
    }
  }
}

// --- Camera Choreography (Well-Framed Hero Orbit, Zero Clipping, One Unbroken Shot) ---
function getCamera(t) {
  let eye, target, fov, roll = 0;

  if (t < 1.25) {
    const u = smootherstep(remap(t, 0.0, 1.25));
    eye = [0, lerp(2.1, 1.60, u), lerp(15.0, 12.2, u)];
    target = [0, lerp(2.0, 1.45, u), 0];
    fov = lerp(46, 54, u);
  } else if (t < 3.00) {
    const u = easeInOutCubic(remap(t, 1.25, 3.00));
    eye = [
      lerp(0.0, -9.2, smootherstep(remap(t, 1.95, 3.00))),
      lerp(1.60, 2.55, u),
      lerp(12.2, 11.4, u),
    ];
    target = [0, lerp(1.45, 2.10, u), lerp(-8.0, -3.2, u)];
    fov = lerp(54, 47, u);
    roll = -0.035 * Math.sin(u * Math.PI);
  } else if (t < 5.50) {
    // Generous hero orbit keeping the entire tractor + 53' trailer cleanly inside frame!
    const u = easeInOutCubic(remap(t, 3.00, 5.50));
    const ang = lerp(-0.56, 0.62, u);
    const radius = lerp(17.2, 18.0, u) - 1.2 * Math.sin(u * Math.PI);
    const cz = -3.4;
    eye = [
      Math.sin(ang) * radius,
      lerp(2.55, 3.45, smootherstep(u)) - 0.55 * Math.sin(u * Math.PI),
      cz + Math.cos(ang) * radius,
    ];
    target = [0, 2.05, -3.4];
    fov = lerp(47, 45, u);
    roll = 0.025 * Math.sin(u * Math.PI);
  } else {
    const u = easeInOutQuart(remap(t, 5.50, 7.15));
    const ang = 0.62, r = 18.0, cz = -3.4;
    eye = [lerp(Math.sin(ang)*r, 0, u), lerp(3.45, 2.2, u), lerp(cz + Math.cos(ang)*r, 14.5, u)];
    target = [0, lerp(2.05, 2.2, u), lerp(-3.4, 0, u)];
    fov = lerp(45, 42, u);
  }

  // Subtle crown impact micro-shake at 7.42s
  if (t >= 7.42 && t < 7.82) {
    const dt = t - 7.42;
    const decay = Math.exp(-dt * 15);
    eye = [eye[0] + Math.sin(dt * 95) * 0.06 * decay, eye[1] + Math.cos(dt * 110) * 0.09 * decay, eye[2]];
  }

  if (H > W * 1.05) {
    fov += 22;
    eye = [
      target[0] + (eye[0] - target[0]) * 1.78,
      target[1] + (eye[1] - target[1]) * 1.22,
      target[2] + (eye[2] - target[2]) * 1.78,
    ];
  }
  return new Camera3D(eye, target, fov, W, H, roll);
}

// --- Main Deterministic Frame Renderer ---
window.renderFrame = function(t) {
  const sc = (H > W * 1.05) ? Math.min(W / 780, H / 1400) : Math.min(W / 1920, H / 1080);
  const cam = getCamera(t);

  // Expanding radial iris light bloom (NO muddy grey intermediate!)
  const bloomWave = easeOutExpo(remap(t, 7.42, 8.08));
  const logoSolid = smootherstep(remap(t, 7.36, 7.68));

  glowCtx.clearRect(0, 0, W, H);
  glowCtx.globalCompositeOperation = 'lighter';

  // === 1. DARK OBSIDIAN ATMOSPHERE ===
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.44, 0, W * 0.5, H * 0.44, W * 0.72);
  bg.addColorStop(0, '#0C172E');
  bg.addColorStop(0.5, '#060B18');
  bg.addColorStop(1, '#02040A');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Crimson/navy horizon atmosphere during highway & truck
  const hwyPresence = smootherstep(remap(t, 1.0, 1.8)) * (1 - smootherstep(remap(t, 5.7, 7.0)));
  if (hwyPresence > 0.005) {
    const hz = cam.project([0, 0.2, -90]);
    const hy = hz ? clamp(hz[1], H*0.25, H*0.75) : H * 0.50;
    const hg = ctx.createRadialGradient(W*0.5, hy, 0, W*0.5, hy, W * 0.58);
    hg.addColorStop(0, `rgba(220, 38, 38, ${0.18 * hwyPresence})`);
    hg.addColorStop(0.35, `rgba(30, 58, 115, ${0.17 * hwyPresence})`);
    hg.addColorStop(1, 'rgba(6, 11, 24, 0)');
    ctx.fillStyle = hg;
    ctx.fillRect(0, 0, W, H);
  }

  // Drifting depth-of-field dust motes
  if (bloomWave < 0.98) {
    const dustAlpha = (1 - bloomWave) * 0.46;
    for (const d of DUST) {
      const px = ((d.x + d.vx * t + 1.5) % 2.2 - 1.1) * W * 0.5 + W * 0.5;
      const py = ((d.y + d.vy * t + 1.5) % 1.4 - 0.7) * H * 0.5 + H * 0.5;
      const tw = 0.55 + 0.45 * Math.sin(t * 2.4 + d.phase);
      ctx.fillStyle = `rgba(190, 215, 255, ${dustAlpha * d.z * tw * 0.65})`;
      ctx.beginPath();
      ctx.arc(px, py, d.r * sc * (0.6 + d.z * 0.7), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // === 2. STAGE 1: SINGLE GLOWING POINT -> STREAKS INTO HIGHWAY (0.00 - 2.25s) ===
  if (t < 2.25) {
    const ignite = easeOutExpo(remap(t, 0.04, 0.42));
    const launch = smootherstep(remap(t, 0.40, 1.82));
    const fadeTail = 1 - smootherstep(remap(t, 1.52, 2.20));

    const pointAt = (u) => [
      Math.sin(u * Math.PI * 1.65) * 3.8 * Math.sin(u * Math.PI),
      lerp(2.05, 0.08, easeInOutCubic(u)) + Math.sin(u * Math.PI) * 1.15,
      lerp(4.5, -18.0, easeInCubic(u)),
    ];

    if (launch > 0.005 && fadeTail > 0.005) {
      const steps = 48;
      const headU = launch;
      const tailU = Math.max(0, headU - 0.58);
      const trail2d = [];
      for (let i = 0; i <= steps; i++) {
        const u = lerp(tailU, headU, i / steps);
        const p = cam.project(pointAt(u));
        if (p) trail2d.push([p[0], p[1], i / steps]);
      }
      for (let i = 0; i < trail2d.length - 1; i++) {
        const frac = trail2d[i + 1][2];
        strokeGlowingPath(
          glowCtx,
          [[trail2d[i][0], trail2d[i][1]], [trail2d[i+1][0], trail2d[i+1][1]]],
          frac > 0.65 ? 'white' : 'crimson',
          (1.2 + frac * 5.2) * sc,
          frac * frac * fadeTail
        );
      }
    }

    const hp = cam.project(pointAt(launch));
    if (hp && fadeTail > 0.01) {
      const pulse = 1 + 0.18 * Math.sin(t * 14) * (1 - launch);
      drawAnamorphicFlare(glowCtx, hp[0], hp[1], (26 + 28 * ignite) * pulse * sc * clamp(10 / hp[2], 0.5, 1.8), ignite * fadeTail, 'crimson');
    }
  }

  // === 3. STAGE 2: 3D PERSPECTIVE HIGHWAY (1.15 - 6.05s) ===
  const hwyGrow = smootherstep(remap(t, 1.15, 2.20));
  const hwyUnravel = HOLD_TRUCK > 0.5 ? 0 : smootherstep(remap(t, 5.45, 6.10));
  const hwyAlpha = hwyGrow * (1 - hwyUnravel) * (1 - CORRIDOR * 0.82);

  if (hwyAlpha > 0.005) {
    const roadScroll = (ROAD_CLOCK == null ? t : ROAD_CLOCK) * 29.0;
    const zNear = 18, zFar = -65;

    // Distant mountain ridge
    const mtnPts = [];
    for (let i = -14; i <= 14; i++) {
      const my = 1.6 + 2.4 * Math.sin(i * 0.72 + 1.1) + 1.4 * Math.cos(i * 1.45);
      mtnPts.push([i * 5.4, Math.max(0.2, my), -58]);
    }
    draw3DPolyline(glowCtx, cam, mtnPts, 'white', 1.1, hwyAlpha * 0.26, hwyGrow);

    const railSpread = lerp(0.15, 4.2, easeOutCubic(hwyGrow));
    // Twin outer crimson highway rails shooting directly OUT OF THE MOVING POINT!
    const ptU = smootherstep(remap(t, 0.40, 1.82));
    const ptX = Math.sin(ptU * Math.PI * 1.65) * 3.8 * Math.sin(ptU * Math.PI);
    const ptY = lerp(2.05, 0.08, easeInOutCubic(ptU)) + Math.sin(ptU * Math.PI) * 1.15;
    const ptZ = lerp(4.5, -18.0, easeInCubic(ptU));
    const splitP = easeOutCubic(remap(t, 1.12, 2.05));
    const originBlend = 1 - smootherstep(remap(t, 1.12, 1.95));

    for (const side of [-1, 1]) {
      const railPts = [];
      // Build rail from origin near the point outward toward both camera (zNear) and horizon (zFar)
      const zStart = lerp(ptZ, zNear, splitP);
      const zEnd = lerp(ptZ, zFar, splitP);
      const segs = 22;
      for (let i = 0; i <= segs; i++) {
        const f = i / segs;
        const z = lerp(zEnd, zStart, f);
        // Near the point during early split, pinch smoothly into the point's exact 3D position!
        const distFromPt = clamp(Math.abs(z - ptZ) / 14.0, 0, 1);
        const pinch = originBlend * (1 - distFromPt * 0.35);
        const x = lerp(side * 4.2, ptX, pinch);
        const y = lerp(0.02, ptY, pinch);
        railPts.push([x, y, z]);
      }
      draw3DPolyline(glowCtx, cam, railPts, 'crimson', 3.0, hwyAlpha * 0.94, 1.0);

      const shAlpha = hwyAlpha * smootherstep(remap(t, 1.55, 2.15)) * 0.26;
      if (shAlpha > 0.005) {
        const shPts = [];
        for (let z = zNear; z >= zFar; z -= 6) shPts.push([side * 5.8, 0.02, z]);
        draw3DPolyline(glowCtx, cam, shPts, 'white', 1.0, shAlpha, 1.0);
      }
    }

    // Center lane dashes racing past
    const dashPeriod = 7.5, dashLen = 3.2, phase = roadScroll % dashPeriod;
    for (let z = zNear + dashPeriod; z >= zFar; z -= dashPeriod) {
      const dz1 = z - phase, dz2 = dz1 - dashLen;
      if (dz1 > zNear + 2 || dz2 < zFar) continue;
      draw3DPolyline(glowCtx, cam, [[0, 0.02, dz1], [0, 0.02, dz2]], 'white', 2.4, hwyAlpha * 0.78, 1.0);
    }

    // Roadside speed pylons
    const postPeriod = 14.0, postPhase = roadScroll % postPeriod;
    for (let z = zNear + postPeriod; z >= zFar; z -= postPeriod) {
      const pz = z - postPhase;
      if (pz > zNear || pz < zFar) continue;
      for (const side of [-1, 1]) {
        draw3DPolyline(glowCtx, cam, [[side*(railSpread+2.5), 0, pz], [side*(railSpread+2.5), 1.4, pz]], 'crimson', 1.4, hwyAlpha * 0.34, 1.0);
      }
    }
  }

  // === 3b. CONTINUITY BRIDGE: LEADING COMET RACES UP HIGHWAY & IGNITES THE SEMI-TRUCK (2.00 - 3.15s) ===
  if (t >= 2.00 && t <= 3.15) {
    const rise = smootherstep(remap(t, 2.00, 2.88));
    const fade = 1 - smootherstep(remap(t, 2.82, 3.15));
    const bridgePts = [];
    const tail = Math.max(0, rise - 0.55);
    for (let i = 0; i <= 24; i++) {
      const f = lerp(tail, rise, i / 24);
      const lift = smootherstep(remap(f, 0.55, 1.0));
      bridgePts.push([Math.sin(f * Math.PI) * 0.65, lerp(0.04, 1.55, lift), lerp(-34.0, 5.58, f)]);
    }
    draw3DPolyline(glowCtx, cam, bridgePts, 'white', 3.8, fade, 1.0);
    const tip = cam.project(bridgePts[bridgePts.length - 1]);
    if (tip) drawAnamorphicFlare(glowCtx, tip[0], tip[1], 36 * sc, fade, 'crimson');
  }

  // === 4. STAGE 3: SCULPTED 3D SEMI-TRUCK IN LIGHT (2.75 - 5.95s) ===
  const truckSketch = remap(t, 2.75, 4.10);
  const holdingTruck = HOLD_TRUCK > 0 || CORRIDOR > 0;
  const truckFadeOut = holdingTruck ? HOLD_TRUCK : (1 - smootherstep(remap(t, 5.58, 6.12)));
  const truckAlpha = smootherstep(remap(t, 2.75, 3.05)) * truckFadeOut;

  if (truckAlpha > 0.005) {
    const suspY = Math.sin(t * 16.0) * 0.025 * truckFadeOut;

    // 4a. Depth-sorted translucent dark-glass faces (gives real 3D mass & cleans up back-edge clutter!)
    const projectedFaces = [];
    for (const face of TRUCK.faces) {
      const fp = smootherstep(remap(truckSketch, face.order * 0.72 + 0.12, face.order * 0.72 + 0.48));
      if (fp <= 0.01) continue;
      const pts2d = [];
      let avgZ = 0, valid = true;
      for (const p of face.pts) {
        const pr = cam.project([p[0], p[1] + suspY, p[2]]);
        if (!pr) { valid = false; break; }
        pts2d.push([pr[0], pr[1]]);
        avgZ += pr[2];
      }
      if (valid) projectedFaces.push({ pts2d, z: avgZ / pts2d.length, shade: face.shade, alpha: fp * truckAlpha });
    }
    projectedFaces.sort((a, b) => b.z - a.z);
    for (const f of projectedFaces) {
      ctx.save();
      ctx.fillStyle = `rgba(7, 15, 32, ${f.shade * f.alpha})`;
      ctx.beginPath();
      ctx.moveTo(f.pts2d[0][0], f.pts2d[0][1]);
      for (let i = 1; i < f.pts2d.length; i++) ctx.lineTo(f.pts2d[i][0], f.pts2d[i][1]);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 4b. Volumetric Headlight Beams & Asphalt Light Pools!
    const beamAlpha = smootherstep(remap(t, 3.10, 3.60)) * truckFadeOut;
    if (beamAlpha > 0.01) {
      for (const side of [-1, 1]) {
        const hl = cam.project([side * 1.06, 1.18 + suspY, 5.48]);
        const b1 = cam.project([side * 0.20, 0.04, 18.5]);
        const b2 = cam.project([side * 3.10, 0.04, 18.5]);
        if (hl && b1 && b2) {
          glowCtx.save();
          const grad = glowCtx.createLinearGradient(hl[0], hl[1], (b1[0]+b2[0])*0.5, (b1[1]+b2[1])*0.5);
          grad.addColorStop(0, `rgba(255, 248, 225, ${0.72 * beamAlpha})`);
          grad.addColorStop(0.32, `rgba(255, 215, 145, ${0.32 * beamAlpha})`);
          grad.addColorStop(1, 'rgba(255, 190, 110, 0)');
          glowCtx.fillStyle = grad;
          glowCtx.beginPath();
          glowCtx.moveTo(hl[0], hl[1]);
          glowCtx.lineTo(b1[0], b1[1]);
          glowCtx.lineTo(b2[0], b2[1]);
          glowCtx.closePath();
          glowCtx.fill();
          glowCtx.restore();

          drawAnamorphicFlare(glowCtx, hl[0], hl[1], 36 * sc * clamp(14 / hl[2], 0.5, 1.5), beamAlpha * 0.98, 'warm');
        }
      }
    }

    // 4c. Structural Luminous Lines
    for (const line of TRUCK.lines) {
      const lp = smootherstep(remap(truckSketch, line.order * 0.72, line.order * 0.72 + 0.36));
      if (lp <= 0.001) continue;
      const lifted = line.pts.map(([x, y, z]) => [x, y + suspY, z]);
      draw3DPolyline(glowCtx, cam, lifted, line.color, line.width, truckAlpha, lp);
    }

    // 4d. Authentic Amber Roof Clearance Lights & Trailer Marker Dots
    const mkAlpha = smootherstep(remap(t, 3.35, 3.85)) * truckFadeOut;
    if (mkAlpha > 0.01) {
      for (const [mx, my, mz, col] of TRUCK.markers) {
        const mp = cam.project([mx, my + suspY, mz]);
        if (mp) drawAnamorphicFlare(glowCtx, mp[0], mp[1], 9 * sc, mkAlpha * 0.85, col);
      }
    }

    // 4e. Spinning 3D Wheels
    const wheelProg = smootherstep(remap(t, 3.00, 3.70));
    if (wheelProg > 0.01) {
      const spinAngle = t * 18.5;
      for (const wh of TRUCK.wheels) {
        const tirePts = [], rimPts = [];
        for (let i = 0; i <= 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          tirePts.push([wh.x, wh.y + Math.sin(a) * wh.r, wh.z + Math.cos(a) * wh.r]);
          rimPts.push([wh.x, wh.y + Math.sin(a) * (wh.r * 0.52), wh.z + Math.cos(a) * (wh.r * 0.52)]);
        }
        draw3DPolyline(glowCtx, cam, tirePts, 'white', 2.2, truckAlpha * wheelProg, wheelProg);
        draw3DPolyline(glowCtx, cam, rimPts, 'crimson', 1.6, truckAlpha * wheelProg * 0.9, wheelProg);
        for (let s = 0; s < 3; s++) {
          const a = spinAngle + (s / 5) * Math.PI * 2;
          draw3DPolyline(glowCtx, cam, [
            [wh.x, wh.y, wh.z],
            [wh.x, wh.y + Math.sin(a) * (wh.r * 0.52), wh.z + Math.cos(a) * (wh.r * 0.52)],
          ], 'white', 1.3, truckAlpha * wheelProg * 0.85, 1.0);
        }
      }
    }

    // 4f. Aerodynamic Wind-Stream Ribbons
    const windAlpha = smootherstep(remap(t, 3.55, 4.15)) * truckFadeOut * 0.65;
    if (windAlpha > 0.01) {
      for (let wi = 0; wi < TRUCK.wind.length; wi++) {
        const pulse = (t * 1.4 + wi * 0.33) % 1.0;
        draw3DPolyline(glowCtx, cam, TRUCK.wind[wi], wi === 0 ? 'crimson' : 'white', 1.4, windAlpha * (0.4 + 0.6 * Math.sin(pulse * Math.PI)), 1.0);
      }
    }
  }


  // === AD CHAPTER: Canada–United States corridor of the same crimson rails ===
  if (CORRIDOR > 0.01) {
    const camC = getCamera(5.20);
    const rise = CORRIDOR;
    for (const side of [-1, 1]) {
      const arc = [];
      for (let i = 0; i <= 28; i++) {
        const u = i / 28;
        const z = lerp(16, -58, u);
        const x = side * lerp(4.2, 11.5, smootherstep(u)) * (0.35 + 0.65 * rise);
        const y = 0.04 + Math.sin(u * Math.PI) * 3.4 * rise;
        arc.push([x, y, z]);
      }
      draw3DPolyline(glowCtx, camC, arc, 'crimson', 2.6, 0.25 + 0.7 * rise, rise);
    }
    const spine = [];
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      spine.push([Math.sin(u * Math.PI * 1.2) * 1.4 * rise, 0.08 + Math.sin(u * Math.PI) * 5.2 * rise, lerp(14, -52, u)]);
    }
    draw3DPolyline(glowCtx, camC, spine, 'white', 2.2, 0.35 + 0.55 * rise, rise);
  }

  // === 5. STAGE 4: CHOREOGRAPHED CONTINUOUS MORPH INTO EXACT TRACED LOGO (5.42 - 7.85s) ===
  if (t >= 5.42 && t <= 7.90) {
    const ribbonIn = smootherstep(remap(t, 5.42, 5.75));
    const ribbonOut = 1 - smootherstep(remap(t, 7.45, 7.88));

    for (const rib of LOCKUP.ribbons) {
      const m = easeInOutCubic(remap(t, 5.52 + rib.stagger * 0.72, 6.82 + rib.stagger * 0.72));
      const pts2d = [];
      const arc = Math.sin(m * Math.PI);

      for (let k = 0; k < rib.target.length; k++) {
        const p3 = cam.project(rib.src3d[k]);
        const sx = p3 ? clamp(p3[0], -W*0.15, W*1.15) : W * 0.5;
        const sy = p3 ? clamp(p3[1], -H*0.15, H*1.15) : H * 0.5;
        const tx = rib.target[k][0];
        const ty = rib.target[k][1];
        const bend = arc * (0.45 + 0.55 * Math.sin((k / (rib.target.length - 1)) * Math.PI));
        pts2d.push([lerp(sx, tx, m) + rib.swirl[0] * bend, lerp(sy, ty, m) + rib.swirl[1] * bend]);
      }

      const w = lerp(2.2, 3.0, m) * sc;
      const col = (m > 0.18 && m < 0.85 && rib.targetGroup === 'hex') ? 'crimson' : 'white';
      strokeGlowingPath(glowCtx, pts2d, col, w, ribbonIn * ribbonOut);

      if (m > 0.08 && m < 0.94) {
        const hp = pts2d[Math.min(pts2d.length - 1, Math.floor(m * pts2d.length))];
        drawAnamorphicFlare(glowCtx, hp[0], hp[1], 11 * sc, ribbonIn * arc * 0.72, 'crimson');
      }
    }
  }

  // === 6. STAGE 5: THE RED CROWN LANDS + SPARKS (7.08 - 8.40s) ===
  const crownDrop = easeOutBack(remap(t, 7.08, 7.42), 0.42);
  const crownWireAlpha = smootherstep(remap(t, 7.08, 7.22)) * (1 - smootherstep(remap(t, 7.48, 7.88)));

  if (t >= 7.08 && crownWireAlpha > 0.005) {
    const dy = lerp(-H * 0.24, 0, clamp(crownDrop, 0, 1.04));
    const scaleY = lerp(0.84, 1.0, clamp(crownDrop, 0, 1));
    for (const loop of LOGO_PATHS.crown) {
      const pts = loop.map(([nx, ny]) => [
        LOCKUP.logoCx + nx * LOCKUP.logoSize,
        LOCKUP.logoCy + ny * LOCKUP.logoSize * scaleY + dy,
      ]);
      pts.push(pts[0]);
      strokeGlowingPath(glowCtx, pts, 'crimson', 3.4 * sc, crownWireAlpha);
    }
  }

  if (t >= 7.41 && t <= 8.40) {
    const dt = t - 7.41;
    const crownY = LOCKUP.logoCy - LOCKUP.logoSize * 0.34;
    const flash = Math.exp(-dt * 9.0);
    if (flash > 0.01) {
      drawAnamorphicFlare(glowCtx, LOCKUP.logoCx, crownY, 175 * sc * (1 + dt * 2.4), flash * 1.15, 'crimson');
    }
    for (const sp of CROWN_SPARKS) {
      if (dt > sp.life) continue;
      const u = dt / sp.life;
      const drag = (1 - Math.exp(-dt * 3.2)) / 3.2;
      const x = LOCKUP.logoCx + sp.ox * LOCKUP.logoSize + sp.vx * drag * sc;
      const y = LOCKUP.logoCy + sp.oy * LOCKUP.logoSize + sp.vy * drag * sc + 330 * dt * dt * sc;
      const prevDt = Math.max(0, dt - 0.024);
      const pDrag = (1 - Math.exp(-prevDt * 3.2)) / 3.2;
      const px = LOCKUP.logoCx + sp.ox * LOCKUP.logoSize + sp.vx * pDrag * sc;
      const py = LOCKUP.logoCy + sp.oy * LOCKUP.logoSize + sp.vy * pDrag * sc + 330 * prevDt * prevDt * sc;
      strokeGlowingPath(glowCtx, [[px, py], [x, y]], sp.isRed ? 'crimson' : 'warm', sp.size * (1 - u * 0.5) * sc, Math.pow(1 - u, 1.45));
    }
  }

  // === 7. COMPOSITE MULTI-PASS OPTICAL BLOOM ON DARK SCENE ===
  // Scale-down bloom keeps the film glow without canvas filter cost on phones.
  bloomACtx.clearRect(0, 0, bloomA.width, bloomA.height);
  bloomACtx.drawImage(glowCanvas, 0, 0, bloomA.width, bloomA.height);

  bloomBCtx.clearRect(0, 0, bloomB.width, bloomB.height);
  bloomBCtx.drawImage(bloomA, 0, 0, bloomB.width, bloomB.height);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.86;
  ctx.drawImage(bloomB, 0, 0, W, H);
  ctx.globalAlpha = 0.92;
  ctx.drawImage(bloomA, 0, 0, W, H);
  ctx.globalAlpha = 1.0;
  ctx.drawImage(glowCanvas, 0, 0, glowCanvas.width, glowCanvas.height, 0, 0, W, H);
  ctx.restore();

  // === 8. EXPANDING RADIAL LIGHT-WAVE REVEALING DESIGNED BRIGHT STUDIO ENVIRONMENT ===
  if (bloomWave > 0.002) {
    const maxR = Math.hypot(W, H) * 0.72;
    const waveR = bloomWave * maxR;

    // Reveal the crisp pre-rendered studio cyclorama inside the expanding light circle (zero muddy grey!)
    ctx.save();
    ctx.beginPath();
    ctx.arc(LOCKUP.logoCx, LOCKUP.logoCy, waveR, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(studioCanvas, 0, 0, studioCanvas.width, studioCanvas.height, 0, 0, W, H);

    // Soft studio contact shadow directly under the hexagon's bottom vertex
    const shY = LOCKUP.logoCy + LOCKUP.logoSize * 0.515;
    const shGrad = ctx.createRadialGradient(LOCKUP.logoCx, shY, 0, LOCKUP.logoCx, shY, LOCKUP.logoSize * 0.44);
    shGrad.addColorStop(0, `rgba(15, 23, 42, ${0.18 * logoSolid})`);
    shGrad.addColorStop(0.5, `rgba(15, 23, 42, ${0.06 * logoSolid})`);
    shGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.save();
    ctx.translate(LOCKUP.logoCx, shY);
    ctx.scale(1.0, 0.17);
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.arc(0, 0, LOCKUP.logoSize * 0.44, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.restore();

    // Luminous glowing shockwave rim right on the expanding edge!
    if (bloomWave < 0.99) {
      const rimAlpha = (1 - bloomWave) * 0.95;
      ctx.save();
      const rimW = 140 * sc;
      const rimG = ctx.createRadialGradient(
        LOCKUP.logoCx, LOCKUP.logoCy, Math.max(0, waveR - rimW * 0.6),
        LOCKUP.logoCx, LOCKUP.logoCy, waveR + rimW * 0.6
      );
      rimG.addColorStop(0, 'rgba(255,255,255,0)');
      rimG.addColorStop(0.42, `rgba(255,255,255,${rimAlpha})`);
      rimG.addColorStop(0.68, `rgba(239,68,68,${0.45 * rimAlpha})`);
      rimG.addColorStop(1, 'rgba(239,68,68,0)');
      ctx.fillStyle = rimG;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  }

  // === 9. EXACT REAL MAJHA WALA LOGO SOLIDIFICATION ===
  if (logoSolid > 0.002 && logoImg) {
    const drawW = LOCKUP.logoSize;
    const drawH = drawW * (LOGO_PATHS.height / LOGO_PATHS.width);
    ctx.save();
    ctx.globalAlpha = logoSolid;
    const settle = lerp(1.016, 1.0, easeOutCubic(logoSolid));
    ctx.translate(LOCKUP.logoCx, LOCKUP.logoCy);
    ctx.scale(settle, settle);
    ctx.drawImage(logoImg, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
    ctx.restore();

    // Draw crisp crimson & amber ember sparks ON TOP of the bright studio so the crown burst reads clearly!
    if (t >= 7.41 && t <= 8.35) {
      const dt = t - 7.41;
      ctx.save();
      ctx.lineCap = 'round';
      for (const sp of CROWN_SPARKS) {
        if (dt > sp.life) continue;
        const u = dt / sp.life;
        const drag = (1 - Math.exp(-dt * 3.2)) / 3.2;
        const x = LOCKUP.logoCx + sp.ox * LOCKUP.logoSize + sp.vx * drag * sc;
        const y = LOCKUP.logoCy + sp.oy * LOCKUP.logoSize + sp.vy * drag * sc + 330 * dt * dt * sc;
        const prevDt = Math.max(0, dt - 0.022);
        const pDrag = (1 - Math.exp(-prevDt * 3.2)) / 3.2;
        const px = LOCKUP.logoCx + sp.ox * LOCKUP.logoSize + sp.vx * pDrag * sc;
        const py = LOCKUP.logoCy + sp.oy * LOCKUP.logoSize + sp.vy * pDrag * sc + 330 * prevDt * prevDt * sc;
        const a = Math.pow(1 - u, 1.4) * 0.92;
        ctx.strokeStyle = sp.isRed ? `rgba(220, 38, 38, ${a})` : `rgba(234, 88, 12, ${a * 0.85})`;
        ctx.lineWidth = Math.max(1.2, sp.size * (1 - u * 0.45) * sc * 1.15);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(x, y);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // === 10. COMPANY NAME — CLEAN PER-CHARACTER LIGHT EMERGENCE (ZERO CHOPPED LETTERS!) ===
  if (t >= 7.52 && !window.MAJHA_HIDE_TITLE) {
    const titleY = (H > W * 1.05) ? H * 0.58 : H * 0.842;
    const text = 'MAJHA WALA TRANSPORTATION INC.';
    ctx.save();
    let titlePx = Math.round((H > W * 1.05 ? 42 : 74) * Math.max(sc, H > W * 1.05 ? 0.72 : 0.55));
    ctx.font = `800 ${titlePx}px 'BarlowCondensed', sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let tracking = 4.5 * sc;
    while (titlePx > 16) {
      ctx.font = `800 ${titlePx}px 'BarlowCondensed', sans-serif`;
      const probe = [...text].reduce((sum, ch) => sum + ctx.measureText(ch).width, 0) + tracking * (text.length - 1);
      if (probe <= W * 0.92) break;
      titlePx -= 1;
      tracking = Math.max(0.6, tracking * 0.96);
    }
    const chars = [...text];
    const widths = chars.map(ch => ctx.measureText(ch).width);
    const totalW = widths.reduce((a, b) => a + b, 0) + tracking * (chars.length - 1);

    let cx = W * 0.5 - totalW * 0.5;
    const mid = (chars.length - 1) * 0.5;
    for (let i = 0; i < chars.length; i++) {
      const dist = Math.abs(i - mid) / mid; // 0 at center, 1 at edges
      const cp = smootherstep(remap(t, 7.52 + dist * 0.34, 7.82 + dist * 0.34));
      if (cp > 0.005) {
        const x = cx + widths[i] * 0.5;
        const y = titleY + (1 - cp) * 10 * sc;
        ctx.fillStyle = `rgba(11, 19, 43, ${cp})`;
        ctx.fillText(chars[i], x, y);
      }
      cx += widths[i] + tracking;
    }

    // Expanding crimson rule beneath the name
    const ruleW = 152 * sc * easeOutExpo(remap(t, 7.72, 8.22));
    if (ruleW > 1) {
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(W * 0.5 - ruleW * 0.5, titleY + 50 * sc, ruleW, Math.max(2, 4.5 * sc));
    }
    ctx.restore();
  }
};

// Website ad clock: longer than the 11s logo film, same pictures.
// 0-16 point/line/road/truck, 16-24 night run, 24-31 corridor, 31-46 morph/logo, 46-54 hold.
window.MAJHA_AD_DURATION = 54;
window.mapAdTime = function(adT) {
  const t = clamp(adT, 0, window.MAJHA_AD_DURATION);
  ROAD_CLOCK = null;
  HOLD_TRUCK = 0;
  CORRIDOR = 0;
  if (t < 16) return lerp(0, 5.50, t / 16);
  if (t < 24) {
    HOLD_TRUCK = 1;
    ROAD_CLOCK = 5.20 + (t - 16) * 1.15;
    return 5.20;
  }
  if (t < 31) {
    HOLD_TRUCK = 1;
    ROAD_CLOCK = 5.20 + (t - 16) * 1.15;
    CORRIDOR = smootherstep(remap(t, 24.2, 28.4)) * (1 - smootherstep(remap(t, 29.6, 31)));
    return 5.20;
  }
  if (t < 46) return lerp(5.42, 9.60, (t - 31) / 15);
  return 9.80;
};

window.renderAd = function(adT) {
  const ft = window.mapAdTime(adT);
  window.renderFrame(ft);
};

window.filmReady = function() {
  return Boolean(logoImg);
};

})();
