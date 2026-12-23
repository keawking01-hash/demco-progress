// Realistic view: real materials, sun + sky light with soft shadows that build up while the camera stands still.
// Geometry comes from sub_sys.js (B box, C cylinder, M triangle list); SUB_SYS.LOOK[code][id] names the material when it is not the system key.
window.REAL = (function () {
  const T = THREE, rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
  const cv = (n, f) => { const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n); return c; };
  // speckle + soft blotches; drawn wrapped so the tile has no seam
  function noise(g, n, dots, a, blot, b) {
    const put = (x, y, r, s) => { for (const dx of [-n, 0, n]) for (const dy of [-n, 0, n]) { if (x + dx + r < 0 || x + dx - r > n || y + dy + r < 0 || y + dy - r > n) continue; const q = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); q.addColorStop(0, s); q.addColorStop(1, s.replace(/[\d.]+\)$/, '0)')); g.fillStyle = q; g.fillRect(x + dx - r, y + dy - r, 2 * r, 2 * r); } };
    for (let i = 0; i < blot; i++) put(rnd() * n, rnd() * n, n * (.06 + rnd() * .16), `rgba(${rnd() < .5 ? '0,0,0' : '255,255,255'},${b})`);
    for (let i = 0; i < dots; i++) { g.fillStyle = `rgba(${rnd() < .5 ? '0,0,0' : '255,255,255'},${a * rnd()})`; g.fillRect(rnd() * n, rnd() * n, 1 + rnd() * 2, 1 + rnd() * 2); }
  }
  const flat = c => (g, n) => { g.fillStyle = c; g.fillRect(0, 0, n, n); };
  const grid = (c, line, k, w) => (g, n) => { flat(c)(g, n); noise(g, n, 1500, .05, 12, .02); g.strokeStyle = line; g.lineWidth = w; const s = n / k; g.beginPath(); for (let i = 0; i <= k; i++) { g.moveTo(i * s, 0); g.lineTo(i * s, n); g.moveTo(0, i * s); g.lineTo(n, i * s); } g.stroke(); };
  const speck = (c, d, a, bl, b) => (g, n) => { flat(c)(g, n); noise(g, n, d, a, bl, b); };
  const wood = (g, n) => { flat('#8a6240')(g, n); for (let i = 0; i < 260; i++) { const x = rnd() * n; g.strokeStyle = `rgba(${rnd() < .6 ? '50,28,12' : '190,150,110'},${.08 + rnd() * .14})`; g.lineWidth = .6 + rnd() * 2; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 8 * rnd(), n / 3, x - 8 * rnd(), n * .66, x, n); g.stroke(); } };
  const checker = (g, n) => { flat('#7d8184')(g, n); const s = n / 8; g.lineCap = 'round'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const x = (i + .5) * s, y = (j + .5) * s, d = (i + j) % 2 ? 1 : -1; for (const [c, o] of [['#4d5154', 2], ['#b4b8ba', 0]]) { g.strokeStyle = c; g.lineWidth = s * .16; g.beginPath(); g.moveTo(x - s * .27, y - d * s * .27 + o); g.lineTo(x + s * .27, y + d * s * .27 + o); g.stroke(); } } };
  const grate = (g, n) => { flat('#15171a')(g, n); const s = n / 10; for (let i = 0; i < 10; i++) { g.fillStyle = '#85898b'; g.fillRect(i * s, 0, s * .32, n); g.fillStyle = '#a5a8a9'; g.fillRect(i * s, 0, s * .1, n); } g.fillStyle = '#75797b'; for (const y of [0, .5]) g.fillRect(0, y * n, n, n * .03); };
  // cubicle front, stretched to each side face: door joint, hinges and handle
  // housing of transformers and generators: two door leaves and ventilation louvres
  const cubicle = (g, n) => { flat('#c3c9c4')(g, n); noise(g, n, 900, .03, 6, .015); g.strokeStyle = '#7d8480'; g.lineWidth = n * .007; for (const x of [.04, .5]) g.strokeRect(n * x, n * .05, n * .46, n * .9); g.fillStyle = '#5c625f'; for (const x of [.13, .59]) for (let i = 0; i < 9; i++) g.fillRect(n * x, n * (.13 + i * .025), n * .28, n * .011); g.fillStyle = '#4a4d4f'; g.fillRect(n * .455, n * .48, n * .018, n * .09); };
  // chain-link: transparent canvas with diagonal wires
  const mesh = (g, n) => { g.clearRect(0, 0, n, n); const s = n / 6; g.lineWidth = n * .014; for (const [c, o] of [['#5f676c', 2], ['#c3cacd', 0]]) { g.strokeStyle = c; g.beginPath(); for (let i = -6; i <= 12; i++) { g.moveTo(i * s, o); g.lineTo(i * s + n, n + o); g.moveTo(i * s, o); g.lineTo(i * s - n, n + o); } g.stroke(); } };
  const panel = (g, n) => { flat('#d3d5d2')(g, n); noise(g, n, 900, .03, 6, .015); g.strokeStyle = '#7f8380'; g.lineWidth = n * .008; g.strokeRect(n * .03, n * .02, n * .94, n * .96); g.strokeStyle = '#a6a9a6'; g.lineWidth = n * .005; g.strokeRect(n * .08, n * .06, n * .84, n * .88); g.fillStyle = '#4a4d4f'; g.fillRect(n * .84, n * .47, n * .03, n * .1); };
  // name: [texture painter|0, tile size m, colour, roughness, metalness, extra]
  const DEF = {
    PAINT: [speck('#e9e6de', 5000, .035, 26, .018), 3, 0, .92, 0, { bump: .002 }], CONC: [speck('#a9a7a1', 9000, .12, 40, .05), 2, 0, .95, 0, { bump: .004 }], LEAN: [speck('#b9b3a4', 9000, .14, 30, .05), 2, 0, 1, 0], SKIM: [speck('#dedcd6', 4000, .04, 24, .02), 3, 0, .95, 0],
    ARC_ROOF: [speck('#b7bab8', 7000, .06, 30, .03), 3, 0, .55, 0], EPOXY: [speck('#8f9693', 1500, .03, 10, .012), 4, 0, .3, 0, { env: .4 }], VINYL: [grid('#c9bfae', '#a39a8b', 4, 1.5), 1.2, 0, .5, 0], TILE: [grid('#dcd8cf', '#99958d', 4, 4), 1.2, 0, .35, 0], FIN_POLISH: [speck('#b8b4aa', 7000, .08, 30, .04), 2, 0, .45, 0], TBAR: [grid('#f1f1ee', '#c8c9c8', 2, 7), 1.2, 0, .95, 0],
    FRAME: [0, 1, '#1d1e20', .38, .6], DOOR_AL: [0, 1, '#1d1e20', .38, .6], DOOR_STEEL: [speck('#7d868c', 1500, .02, 6, .012), 1, 0, .48, .15], DOOR_WOOD: [wood, 1, 0, .6, 0], GLASS: [0, 1, '#8fa6a6', .03, 0, { op: .3 }], NOSING: [0, 1, '#2c2d30', .7, 0], RAIL: [0, 1, '#8d9498', .42, .35], GALV: [speck('#b3b8bb', 1500, .06, 26, .05), .6, 0, .42, .75], CHECKER: [checker, .24, 0, .45, .7, { bump: .004 }], GRATE: [grate, .4, 0, .7, .1],
    AC_FCU: [0, 1, '#f0f0ec', .45, 0], AC_CDU: [0, 1, '#dfddd3', .5, 0], AC_FAN: [0, 1, '#aab0b3', .45, .4], AC_LOUV: [0, 1, '#1d1e20', .4, .6], DARK: [0, 1, '#1b1c1e', .6, 0], EE_LIGHT: [0, 1, '#ffffff', .5, 0, { em: 1.1 }], EE_POWER: [0, 1, '#f2f1ec', .45, 0], EE_PANEL: [panel, 0, 0, .45, .1], EE_TRAFO: [0, 1, '#6d7a72', .5, .2], EE_GND: [0, 1, '#b8703f', .35, .9],
    FIRE: [0, 1, '#b3151a', .3, .1], SN_FIX: [0, 1, '#f7f7f4', .12, 0], INOX: [speck('#c9cdcf', 800, .03, 14, .04), 1, 0, .25, .95], PUMP: [0, 1, '#2f5f8a', .4, .3], PIPE: [0, 1, '#a7adb0', .45, 0], SN_CW: [0, 1, '#6f94ad', .45, 0], PVC: [0, 1, '#d9a441', .5, 0], DB_CONC: [speck('#a9a7a1', 9000, .12, 40, .05), 2, 0, .95, 0],
    ALU: [0, 1, '#b4b9bc', .4, .6], CUBICLE: [cubicle, 0, 0, .5, .1], GRAVEL: [speck('#8e8a83', 30000, .5, 60, .06), 1, 0, 1, 0, { bump: .01 }], MESH: [mesh, .42, 0, .5, .3, { op: 1 }]
  };
  let ren, out, accum, quad, ocam, scene, sun, sky, amb, env, mats, group = null, ground, dome, ranges = [], n = 0, key = '', rt = true, dist = 45;
  const N = 96, SUN = new T.Vector3(-.46, -.66, .72).normalize(), MID = [8, 6, 1.5], C = new T.Vector3(...MID);
  function skyTex(below, up = ['#5f94cc', '#93b9de', '#d6e3ec']) { // vertical gradient used for the visible sky and for reflections
    const c = document.createElement('canvas'); c.width = 8; c.height = 256; const g = c.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 256);
    [[0, up[0]], [.3, up[1]], [.47, up[2]], [.5, '#dfe6e8'], [.52, below[0]], [1, below[1]]].forEach(s => q.addColorStop(...s)); g.fillStyle = q; g.fillRect(0, 0, 8, 256);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t;
  }
  function init(r) {
    ren = r; scene = new T.Scene(); ocam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    dome = new T.Mesh(new T.SphereGeometry(400, 24, 24).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ map: skyTex(['#dfe6e8', '#dfe6e8']), side: T.BackSide, depthWrite: false })); dome.frustumCulled = false;
    const es = new T.Scene(), ed = new T.Mesh(new T.SphereGeometry(50, 24, 24).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ map: skyTex(['#a5a196', '#8a867c'], ['#a9b6c2', '#c3ccd3', '#dfe4e6']), side: T.BackSide })); es.add(ed);
    const p = new T.PMREMGenerator(ren); env = p.fromScene(es, .02, .1, 100).texture; p.dispose(); scene.environment = env; scene.add(dome);
    const light = (i, s) => { const l = new T.DirectionalLight(0xffffff, i), c = l.shadow.camera; l.castShadow = true; l.shadow.mapSize.set(s, s); c.left = c.bottom = -19; c.right = c.top = 19; c.near = 20; c.far = 72; l.shadow.bias = -.00025; l.shadow.normalBias = .02; l.target.position.copy(C); scene.add(l, l.target); return l; };
    const ms = innerWidth < 700 ? 1024 : 2048; sun = light(2, ms); sun.color.set('#fff3e2'); sky = light(0, ms / 2); sky.color.set('#dbe8f6'); amb = new T.HemisphereLight('#dbe8f6', '#a9a496', 0); scene.add(amb);
    // keys F_* (sub_sys.js) have no entry above: flat colour from SUB_SYS.MAT, shiny when the name is a metal
    const MAT = window.SUB_SYS.MAT; for (const k in MAT) if (k.startsWith('F_') && !DEF[k]) { const me = /alu|chrome|copper|galv|steel|stain|tin|bronze|brass|gis/i.test(k); DEF[k] = [0, 1, MAT[k], me ? .38 : .55, me ? .6 : 0]; }
    mats = {};
    for (const k in DEF) {
      const [paint, , col, ro, me, x = {}] = DEF[k], m = new T.MeshStandardMaterial({ roughness: ro, metalness: me, shadowSide: T.DoubleSide, envMapIntensity: x.env || (me > .3 || ro < .3 ? .9 : .3) });
      if (paint) { const t = new T.CanvasTexture(cv(512, paint)); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = Math.min(8, ren.capabilities.getMaxAnisotropy()); t.encoding = T.sRGBEncoding; m.map = t; if (x.bump) { m.bumpMap = t; m.bumpScale = x.bump; } } else m.color.set(col).convertSRGBToLinear();
      if (x.op) { m.transparent = true; m.opacity = x.op; m.depthWrite = false; } if (x.em) { m.emissive.set('#fff6e0'); m.emissiveIntensity = x.em; }
      mats[k] = m;
    }
    const gt = new T.CanvasTexture(cv(512, speck('#a5a196', 26000, .14, 40, .016))); gt.wrapS = gt.wrapT = T.RepeatWrapping; gt.repeat.set(34, 34); gt.anisotropy = 8; gt.encoding = T.sRGBEncoding;
    ground = new T.Mesh(new T.CircleGeometry(150, 64), new T.MeshStandardMaterial({ map: gt, roughness: 1, envMapIntensity: .3 })); ground.position.set(8, 6, -.012); ground.receiveShadow = true;
    scene.fog = new T.Fog(new T.Color('#dfe6e8').convertSRGBToLinear(), 45, 135); dome.material.fog = false; scene.add(ground);
    rt = ren.capabilities.isWebGL2 && !!(ren.extensions.get('EXT_color_buffer_float') || ren.extensions.get('EXT_color_buffer_half_float'));
    if (!rt) return;
    out = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 }); accum = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false });
    const vs = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', mk = (fs, u, o) => new T.ShaderMaterial(Object.assign({ vertexShader: vs, fragmentShader: 'varying vec2 v;uniform sampler2D t;uniform float a;' + fs, uniforms: u, depthTest: false, depthWrite: false }, o));
    quad = new T.Mesh(new T.PlaneGeometry(2, 2)); quad.frustumCulled = false;
    quad.add_ = mk('void main(){gl_FragColor=vec4(texture2D(t,v).rgb,a);}', { t: { value: out.texture }, a: { value: 1 } }, { transparent: true });
    quad.show = mk('void main(){vec3 c=texture2D(t,v).rgb*a;c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);gl_FragColor=vec4(mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)),1.);}', { t: { value: null }, a: { value: .62 } });
  }
  // el: [{id, e, sol:[[kind,key,...numbers]]}] already filtered by the panel; ug = show underground (no ground surface)
  // view (SUB_SYS.VIEW[code]): mid = centre of the building, half = half width of the shadow area; without it the values of S6 are used
  function build(items, LOOK, ug, view) {
    C.set(...(view ? view.mid : MID)); ground.position.set(C.x, C.y, -.012);
    const big = view && view.half > 25; dist = big ? 2 * view.half : 45; scene.fog.near = big ? 85 : 45; scene.fog.far = big ? 170 : 135; // the light must stand clear of a large building
    [sun, sky].forEach(l => { const c = l.shadow.camera, h = view ? view.half : 19; c.near = big ? .4 * h : 20; c.far = big ? 3.6 * h : 72; l.target.position.copy(C); l.target.updateMatrixWorld(); c.left = c.bottom = -h; c.right = c.top = h; c.updateProjectionMatrix(); l.shadow.normalBias = view ? .06 : .02; });
    if (group) { scene.remove(group); group.traverse(o => o.geometry && o.geometry.dispose()); }
    group = new T.Group(); ranges = []; const B = {}, a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), nn = new T.Vector3(), m4 = new T.Matrix4(), q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), box = new T.BoxGeometry(1, 1, 1).toNonIndexed(), cyls = {};
    const cyl = r => cyls[r > .03 ? 20 : 8] = cyls[r > .03 ? 20 : 8] || new T.CylinderGeometry(1, 1, 1, r > .03 ? 20 : 8).toNonIndexed();
    items.forEach(({ e, sol }) => {
      const L = LOOK[e[0]], all = LOOK['*'] || {}; // '*' = material of a system key in the whole building
      sol.forEach((s, i) => {
        const k = Array.isArray(L) ? L[i] : L || all[s[1]] || s[1], d = DEF[k] || (k[0] === '#' ? DEF.FRAME : DEF.CONC), t = B[k] = B[k] || { p: [], n: [], u: [], r: [] }, v = s.slice(2).map(Number); let P, Nn = null, lo = null, hi = null;
        if (s[0] === 'M') P = v;
        else {
          let g = box;
          if (s[0] === 'C') { a.set(v[0], v[1], v[2]); b.set(v[3], v[4], v[5]); c.copy(b).sub(a); g = cyl(v[6]); q.setFromUnitVectors(Y, nn.copy(c).normalize()); m4.compose(a.add(b).multiplyScalar(.5), q, new T.Vector3(v[6], Math.max(c.length(), .005), v[6])); }
          else { lo = v.slice(0, 3); hi = v.slice(3, 6); m4.makeTranslation((v[0] + v[3]) / 2, (v[1] + v[4]) / 2, (v[2] + v[5]) / 2).scale(new T.Vector3(...[0, 1, 2].map(j => Math.max(v[j + 3] - v[j], .002)))); }
          const h = g.clone().applyMatrix4(m4); P = h.attributes.position.array; if (s[0] === 'C') Nn = h.attributes.normal.array; h.dispose();
        }
        t.r.push([t.p.length / 9, e]);
        for (let j = 0; j < P.length; j += 9) {
          a.set(P[j], P[j + 1], P[j + 2]); b.set(P[j + 3], P[j + 4], P[j + 5]); c.set(P[j + 6], P[j + 7], P[j + 8]); nn.copy(b).sub(a).cross(c.clone().sub(a)).normalize();
          const ax = Math.abs(nn.z) > .7 ? 2 : Math.abs(nn.x) > Math.abs(nn.y) ? 0 : 1;
          const top = k !== 'GRATE' || nn.z > .7; // trench drains: grating on top only
          const tt = top ? t : (B.CONC = B.CONC || { p: [], n: [], u: [], r: [] }); if (!top) tt.r.push([tt.p.length / 9, e]);
          for (let w = 0; w < 9; w += 3) {
            const x = P[j + w], y = P[j + w + 1], z = P[j + w + 2]; tt.p.push(x, y, z); if (Nn) tt.n.push(Nn[j + w], Nn[j + w + 1], Nn[j + w + 2]); else tt.n.push(nn.x, nn.y, nn.z);
            let U = ax === 0 ? y : x, V = ax === 2 ? y : z; const sz = (top ? d : DEF.CONC)[1];
            if (!sz && lo) { const h = ax === 0 ? 1 : 0; U = (U - lo[h]) / (hi[h] - lo[h]); V = ax === 2 ? .5 : (V - lo[2]) / (hi[2] - lo[2]); if (ax === 2) U = .5; tt.u.push(U, V); } else if (k === 'GRATE' && top && lo && hi[1] - lo[1] > hi[0] - lo[0]) tt.u.push(y / sz, x / sz); else tt.u.push(U / (sz || 1), V / (sz || 1));
          }
        }
      });
    });
    for (const k in B) {
      const g = new T.BufferGeometry(); [['position', 'p', 3], ['normal', 'n', 3], ['uv', 'u', 2]].forEach(([w, f, z]) => g.setAttribute(w, new T.Float32BufferAttribute(B[k][f], z)));
      const m = new T.Mesh(g, matOf(k)); m.castShadow = k !== 'GLASS' && k !== 'MESH'; m.receiveShadow = true; m.userData = B[k].r; if (!m.castShadow) m.renderOrder = 2; group.add(m);
    }
    ground.visible = !ug; scene.add(group); n = 0; key = '';
  }
  function pick(ray) {
    const h = ray.intersectObjects(group.children, false)[0]; if (!h) return null; if (ground.visible) { const g = ray.intersectObject(ground)[0]; if (g && g.distance < h.distance) return null; }
    const r = h.object.userData; let lo = 0, hi = r.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (r[m][0] <= h.faceIndex) lo = m; else hi = m - 1; } return r[lo][1];
  }
  // a look that starts with # is a plain colour (equipment parts)
  const matOf = k => mats[k] || (k[0] === '#' ? mats[k] = new T.MeshStandardMaterial({ color: new T.Color(k).convertSRGBToLinear(), roughness: .48, metalness: .1, shadowSide: T.DoubleSide, envMapIntensity: .35 }) : mats.CONC);
  const place = (l, d) => l.position.copy(C).addScaledVector(d, dist);
  // one frame; returns quickly once all light samples are gathered
  function frame(cam) {
    const s = ren.getDrawingBufferSize(new T.Vector2()), k = [...cam.matrixWorld.elements, ...cam.projectionMatrix.elements, s.x, s.y].map(x => x.toFixed(5)).join();
    if (k !== key) { key = k; n = 0; } else if (rt && n > N) return;
    dome.position.copy(cam.position);
    const live = n === 0 || !rt;
    if (live) { place(sun, SUN); sun.intensity = 2; sky.intensity = 0; amb.intensity = .62; }
    else { // jittered sun disc + one random direction of the sky dome (cosine-weighted)
      const j = new T.Vector3(Math.random() - .5, Math.random() - .5, Math.random() - .5).multiplyScalar(.035); place(sun, j.add(SUN).normalize());
      const u = (n * .754877666) % 1, v = (n * .569840291) % 1, r = Math.sqrt(u) * .985, f = 6.28318 * v; place(sky, new T.Vector3(r * Math.cos(f), r * Math.sin(f), Math.sqrt(1 - r * r))); sky.intensity = 1; amb.intensity = .16;
    }
    const st = [ren.shadowMap.enabled, ren.toneMapping, ren.outputEncoding, ren.autoClear]; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFShadowMap;
    if (!rt) { ren.toneMapping = T.ACESFilmicToneMapping; ren.outputEncoding = T.sRGBEncoding; ren.render(scene, cam); }
    else {
      ren.toneMapping = T.NoToneMapping; ren.outputEncoding = T.LinearEncoding;
      if (out.width !== s.x || out.height !== s.y) { out.setSize(s.x, s.y); accum.setSize(s.x, s.y); }
      if (!live) cam.setViewOffset(s.x, s.y, Math.random() - .5, Math.random() - .5, s.x, s.y);
      ren.setRenderTarget(out); ren.render(scene, cam); if (!live) cam.clearViewOffset();
      ren.autoClear = false;
      if (!live) { quad.material = quad.add_; quad.add_.uniforms.a.value = 1 / n; ren.setRenderTarget(accum); ren.render(quad, ocam); }
      ren.setRenderTarget(null); quad.material = quad.show; quad.show.uniforms.t.value = n < 6 ? out.texture : accum.texture; if (live || n >= 6) ren.render(quad, ocam);
      n++;
    }
    [ren.shadowMap.enabled, ren.toneMapping, ren.outputEncoding, ren.autoClear] = st;
  }
  return { init, build, pick, frame, get ready() { return !!ren; }, get samples() { return n; } };
})();
