export type Objetos3D = { destruir: () => void };

type Pieza = {
  malla: import('three').Object3D;
  x: number; y: number; z: number;
  vel: number; fase: number; ax: number; ay: number; az: number; base: [number, number, number]; nace: number; escala: number;
};

export async function iniciarObjetos3D(portada: HTMLElement, reducir: boolean): Promise<Objetos3D | null> {
  const probe = document.createElement('canvas');
  if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) return null;

  const [{ WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, MeshPhysicalMaterial, SphereGeometry, ConeGeometry, LatheGeometry, ExtrudeGeometry, ShapeGeometry, Shape, Vector2, TextureLoader, SRGBColorSpace, MeshBasicMaterial, PMREMGenerator, Fog, Color, DirectionalLight, MathUtils }, { RoundedBoxGeometry }, { RoomEnvironment }] = await Promise.all([
    import('three'),
    import('three/examples/jsm/geometries/RoundedBoxGeometry.js'),
    import('three/examples/jsm/environments/RoomEnvironment.js'),
  ]);

  const lienzo = document.createElement('canvas');
  lienzo.className = 'portada__objetos';
  lienzo.setAttribute('aria-hidden', 'true');
  portada.prepend(lienzo);

  const renderer = new WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.4));
  renderer.setClearColor(0x000000, 0);
  if ('transmissionResolutionScale' in renderer) (renderer as unknown as { transmissionResolutionScale: number }).transmissionResolutionScale = 0.6;

  const escena = new Scene();
  escena.fog = new Fog(new Color('#f4f6fd'), 9, 17);
  const pmrem = new PMREMGenerator(renderer);
  escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const sol = new DirectionalLight(0xffffff, 1.1);
  sol.position.set(-3, 5, 6);
  escena.add(sol);

  const camara = new PerspectiveCamera(35, 1.6, 0.1, 40);
  camara.position.set(0, 0, 9);

  const solido = (color: string, rugosidad = 0.3, laca = 0.7) =>
    new MeshPhysicalMaterial({ color, roughness: rugosidad, metalness: 0.03, clearcoat: laca, clearcoatRoughness: 0.12, envMapIntensity: 1.1 });
  const cristal = (color: string, atenua: string) =>
    new MeshPhysicalMaterial({
      color, roughness: 0.06, metalness: 0, transmission: 1, thickness: 0.9, ior: 1.45,
      clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.7, attenuationColor: new Color(atenua), attenuationDistance: 2.2,
      specularIntensity: 1, specularColor: new Color('#ffffff'),
    });

  const grupo = new Group();
  escena.add(grupo);
  const piezas: Pieza[] = [];
  const mesh = (g: import('three').BufferGeometry, m: import('three').Material, x = 0, y = 0, z = 0) => {
    const o = new Mesh(g, m); o.position.set(x, y, z); return o;
  };
  const caja = (w: number, h: number, d: number, r: number, seg = 8) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001));
  const anade = (malla: import('three').Object3D, x: number, y: number, z: number, vel: number, amp: [number, number, number], giro: [number, number, number], escala = 1) => {
    malla.position.set(x, y, z);
    malla.rotation.set(...giro);
    malla.scale.setScalar(0.001);
    grupo.add(malla);
    piezas.push({ malla, x, y, z, vel, fase: Math.random() * 6.28, ax: amp[0], ay: amp[1], az: amp[2], base: giro, nace: piezas.length * 0.14, escala });
  };
  const redondea = (pts: Array<[number, number]>, r: number) => {
    const f = new Shape(); const n = pts.length;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i + n - 1) % n], p1 = pts[i], p2 = pts[(i + 1) % n];
      const d1 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), d2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
      const a: [number, number] = [p1[0] + ((p0[0] - p1[0]) / d1) * Math.min(r, d1 / 2), p1[1] + ((p0[1] - p1[1]) / d1) * Math.min(r, d1 / 2)];
      const b: [number, number] = [p1[0] + ((p2[0] - p1[0]) / d2) * Math.min(r, d2 / 2), p1[1] + ((p2[1] - p1[1]) / d2) * Math.min(r, d2 / 2)];
      if (i) f.lineTo(a[0], a[1]); else f.moveTo(a[0], a[1]);
      f.quadraticCurveTo(p1[0], p1[1], b[0], b[1]);
    }
    f.closePath();
    return f;
  };
  const extruye = (forma: import('three').Shape, prof: number, bisel: number) =>
    new ExtrudeGeometry(forma, { depth: prof, bevelEnabled: true, bevelSize: bisel, bevelThickness: bisel, bevelSegments: 10, curveSegments: 24 });

  const perla = solido('#f6f7fb', 0.2, 0.9);
  const tinta = solido('#2b4a9e', 0.22, 0.9);
  const cielo = solido('#9fb4f2', 0.22, 0.8);
  const rosa = solido('#ef8d99', 0.22, 0.9);
  const gris = solido('#dfe5f3', 0.35, 0.5);
  const dorado = solido('#f7c948', 0.2, 0.95);

  const ventana = new Group();
  ventana.add(mesh(caja(2.15, 1.42, 0.26, 0.2), cristal('#e6edff', '#8fa8ee')));
  ventana.add(mesh(caja(1.9, 0.2, 0.07, 0.1), cielo, 0, 0.5, 0));
  [-0.84, -0.7, -0.56].forEach((x, i) => ventana.add(mesh(new SphereGeometry(0.05, 32, 24), i === 0 ? tinta : perla, x, 0.5, 0.04)));
  ventana.add(mesh(caja(1.15, 0.58, 0.07, 0.1), tinta, -0.36, 0.06, 0));
  ventana.add(mesh(caja(0.5, 0.1, 0.06, 0.05), perla, 0.64, 0.24, 0));
  ventana.add(mesh(caja(0.42, 0.1, 0.06, 0.05), perla, 0.6, 0.06, 0));
  ventana.add(mesh(caja(0.52, 0.16, 0.07, 0.08), rosa, -0.56, -0.42, 0));
  ventana.add(mesh(caja(0.86, 0.1, 0.06, 0.05), perla, 0.3, -0.42, 0));

  const gFlecha = extruye(redondea([[0, 0], [0, -1.05], [0.25, -0.82], [0.43, -1.2], [0.58, -1.13], [0.4, -0.76], [0.72, -0.76]], 0.07), 0.08, 0.06);
  gFlecha.translate(-0.3, 0.55, -0.04);
  const cursor = mesh(gFlecha, solido('#14161d', 0.22, 0.95));

  const movil = new Group();
  movil.add(mesh(caja(0.84, 1.7, 0.12, 0.16), solido('#20232c', 0.25, 0.9)));
  const pantallaForma = redondea([[-0.37, -0.79], [0.37, -0.79], [0.37, 0.79], [-0.37, 0.79]], 0.11);
  const gPantalla = new ShapeGeometry(pantallaForma, 16);
  gPantalla.computeBoundingBox();
  const uv = gPantalla.attributes.uv, pos = gPantalla.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + 0.37) / 0.74, (pos.getY(i) + 0.79) / 1.58);
  const texMovil = new TextureLoader().load(portada.dataset.movilSrc ?? '', () => { if (reducir) pinta(performance.now()); });
  texMovil.colorSpace = SRGBColorSpace;
  texMovil.anisotropy = 4;
  const recorteMovil = (390 * (1.58 / 0.74)) / 3400;
  texMovil.repeat.set(1, recorteMovil);
  texMovil.offset.set(0, 1 - recorteMovil);
  const matPantalla = new MeshBasicMaterial({ map: texMovil, toneMapped: false });
  movil.add(mesh(gPantalla, matPantalla, 0, 0, 0.062));
  movil.add(mesh(caja(0.24, 0.07, 0.03, 0.035, 5), new MeshBasicMaterial({ color: '#05060a' }), 0, 0.7, 0.07));

  const gota = new LatheGeometry([[0, -0.98], [0.05, -0.85], [0.16, -0.58], [0.33, -0.28], [0.46, 0.02], [0.52, 0.28], [0.46, 0.5], [0.3, 0.64], [0.12, 0.7], [0, 0.71]].map(([r, y]) => new Vector2(r, y)), 96);
  const pin = new Group();
  pin.add(mesh(gota, cristal('#ffe4e8', '#f08a98')));
  pin.add(mesh(new SphereGeometry(0.2, 48, 36), perla, 0, 0.2, 0));

  const estrella: Array<[number, number]> = [];
  for (let i = 0; i < 10; i++) {
    const ang = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.3 : 0.62;
    estrella.push([Math.cos(ang) * r, Math.sin(ang) * r]);
  }
  const gEstrella = extruye(redondea(estrella, 0.2), 0.1, 0.11);
  gEstrella.translate(0, 0, -0.05);

  const burbuja = new Group();
  burbuja.add(mesh(caja(1.5, 1.0, 0.3, 0.42), cristal('#e8f0ff', '#9db6f4')));
  const cola = mesh(new ConeGeometry(0.2, 0.4, 48), cristal('#e8f0ff', '#9db6f4'), -0.46, -0.6, 0);
  cola.rotation.z = Math.PI - 0.45; cola.scale.z = 0.7;
  burbuja.add(cola);
  [-0.28, 0, 0.28].forEach((x) => burbuja.add(mesh(new SphereGeometry(0.085, 32, 24), tinta, x, 0, 0)));

  anade(ventana, 3.3, 1.35, -0.7, 0.5, [0.1, 0.22, 0.04], [0.12, -0.4, 0.05]);
  anade(cursor, 2.35, 0.8, 1.0, 0.7, [0.06, 0.18, 0.05], [0.1, -0.35, 0.08]);
  anade(movil, -3.45, 1.4, -1.0, 0.42, [0.08, 0.25, 0.05], [0.08, 0.42, -0.12], 1.12);
  anade(new Mesh(gEstrella, dorado), 1.15, 2.05, -1.5, 0.5, [0.1, 0.45, 0.08], [0, 0, 0.12]);
  anade(burbuja, -1.85, 2.3, -2.0, 0.4, [0.08, 0.25, 0.05], [0.05, 0.3, 0.05]);
  anade(pin, 3.6, -0.45, 0.4, 0.45, [0.06, 0.3, 0.05], [0.1, -0.3, 0.12]);
  const e2 = new Mesh(gEstrella, dorado);
  anade(e2, -4.5, 0.95, -1.6, 0.55, [0.1, 0.4, 0.1], [0, 0.2, -0.15], 0.5);

  let ancho = 1, alto = 1;
  const medir = () => {
    ancho = portada.clientWidth; alto = portada.clientHeight;
    renderer.setSize(ancho, alto, false);
    camara.aspect = ancho / alto;
    const k = MathUtils.clamp(camara.aspect / 1.6, 0.62, 1.2);
    grupo.scale.setScalar(1);
    grupo.userData.k = k;
    grupo.userData.esc = MathUtils.clamp(ancho / 1440, 0.7, 1.1);
    camara.updateProjectionMatrix();
  };
  medir();
  const ro = new ResizeObserver(medir);
  ro.observe(portada);

  let mx = 0, my = 0, px = 0, py = 0;
  const alMover = (e: PointerEvent) => { mx = (e.clientX / innerWidth) * 2 - 1; my = (e.clientY / innerHeight) * 2 - 1; };
  if (!reducir) addEventListener('pointermove', alMover, { passive: true });

  let visible = true, pausado = false, frame = 0, t0 = performance.now(), tPrev = t0;
  const alPausar = (e: Event) => { pausado = (e as CustomEvent<boolean>).detail; if (!pausado) arrancar(); };
  document.addEventListener('fondo-pausa', alPausar);
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) arrancar(); }, { threshold: 0 });
  io.observe(portada);
  const alOcultar = () => { if (!document.hidden) arrancar(); };
  document.addEventListener('visibilitychange', alOcultar);

  const suave = (x: number) => { const c = Math.min(1, Math.max(0, x)); return 1 - Math.pow(1 - c, 3); };

  const pinta = (ahora: number) => {
    const t = (ahora - t0) / 1000;
    tPrev = ahora;
    const k = grupo.userData.k ?? 1;
    px += (mx - px) * 0.05; py += (my - py) * 0.05;
    const sy = Math.min(scrollY, alto * 1.2);
    camara.position.set(px * 0.55, -py * 0.32, 9);
    camara.lookAt(0, 0, 0);
    grupo.position.y = sy * 0.0034;
    grupo.rotation.y = sy * 0.0007;
    texMovil.offset.y = reducir ? 1 - recorteMovil : (1 - recorteMovil) * (1 - 0.92 * ((Math.sin(t * 0.11 - 1.57) + 1) / 2));
    for (const p of piezas) {
      const nace = reducir ? 1 : suave((t - 0.5 - p.nace) / 1.3);
      p.malla.scale.setScalar(Math.max(0.001, nace) * p.escala * (grupo.userData.esc ?? 1));
      const f = reducir ? 0 : t * p.vel + p.fase;
      p.malla.position.set(p.x * k, p.y + (reducir ? 0 : Math.sin(f) * 0.14), p.z);
      p.malla.rotation.set(p.base[0] + Math.sin(f * 0.8) * p.ax, p.base[1] + Math.sin(f * 0.6 + 1) * p.ay, p.base[2] + Math.sin(f * 0.7 + 2) * p.az);
    }
    renderer.render(escena, camara);
  };

  const bucle = (ahora: number) => {
    frame = 0;
    if (!visible || pausado || document.hidden) return;
    pinta(ahora);
    frame = requestAnimationFrame(bucle);
  };
  function arrancar() { if (!frame && !reducir) frame = requestAnimationFrame(bucle); }

  pinta(performance.now());
  lienzo.classList.add('listo');
  if (!reducir) arrancar();

  return {
    destruir() {
      cancelAnimationFrame(frame); ro.disconnect(); io.disconnect();
      removeEventListener('pointermove', alMover);
      document.removeEventListener('fondo-pausa', alPausar);
      document.removeEventListener('visibilitychange', alOcultar);
      renderer.dispose(); lienzo.remove();
    },
  };
}
