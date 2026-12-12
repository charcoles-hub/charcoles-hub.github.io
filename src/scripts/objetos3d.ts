export type Objetos3D = { destruir: () => void };

type Pieza = {
  malla: import('three').Object3D;
  x: number; y: number; z: number;
  vel: number; fase: number; ax: number; ay: number; az: number; base: [number, number, number]; nace: number; escala: number;
};

export async function iniciarObjetos3D(portada: HTMLElement, reducir: boolean): Promise<Objetos3D | null> {
  const probe = document.createElement('canvas');
  if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) return null;

  const [{ WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, MeshPhysicalMaterial, SphereGeometry, ConeGeometry, LatheGeometry, ExtrudeGeometry, Shape, Vector2, PMREMGenerator, Fog, Color, DirectionalLight, MathUtils }, { RoundedBoxGeometry }, { RoomEnvironment }] = await Promise.all([
    import('three'),
    import('three/examples/jsm/geometries/RoundedBoxGeometry.js'),
    import('three/examples/jsm/environments/RoomEnvironment.js'),
  ]);

  const lienzo = document.createElement('canvas');
  lienzo.className = 'portada__objetos';
  lienzo.setAttribute('aria-hidden', 'true');
  portada.prepend(lienzo);

  const renderer = new WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.setClearColor(0x000000, 0);

  const escena = new Scene();
  escena.fog = new Fog(new Color('#f4f6fd'), 9, 17);
  const pmrem = new PMREMGenerator(renderer);
  escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const sol = new DirectionalLight(0xffffff, 1.1);
  sol.position.set(-3, 5, 6);
  escena.add(sol);

  const camara = new PerspectiveCamera(35, 1.6, 0.1, 40);
  camara.position.set(0, 0, 9);

  const material = (color: string, rugosidad = 0.3, laca = 0.6) =>
    new MeshPhysicalMaterial({ color, roughness: rugosidad, metalness: 0.04, clearcoat: laca, clearcoatRoughness: 0.18, envMapIntensity: 1.05 });

  const grupo = new Group();
  escena.add(grupo);
  const piezas: Pieza[] = [];
  const mesh = (g: import('three').BufferGeometry, m: import('three').Material, x = 0, y = 0, z = 0) => {
    const o = new Mesh(g, m); o.position.set(x, y, z); return o;
  };
  const anade = (malla: import('three').Object3D, x: number, y: number, z: number, vel: number, amp: [number, number, number], giro: [number, number, number], escala = 1) => {
    malla.position.set(x, y, z);
    malla.rotation.set(...giro);
    malla.scale.setScalar(0.001);
    grupo.add(malla);
    piezas.push({ malla, x, y, z, vel, fase: Math.random() * 6.28, ax: amp[0], ay: amp[1], az: amp[2], base: giro, nace: piezas.length * 0.14, escala });
  };

  const perla = material('#f6f7fb', 0.24, 0.9);
  const tinta = material('#2b4a9e', 0.26, 0.8);
  const cielo = material('#b9c6f5', 0.3, 0.6);
  const gris = material('#dde3f2', 0.4, 0.4);

  const ventana = new Group();
  ventana.add(mesh(new RoundedBoxGeometry(2.0, 1.32, 0.16, 5, 0.1), perla));
  ventana.add(mesh(new RoundedBoxGeometry(1.84, 0.2, 0.05, 3, 0.02), cielo, 0, 0.5, 0.09));
  [-0.8, -0.67, -0.54].forEach((x, i) => ventana.add(mesh(new SphereGeometry(0.045, 20, 14), i === 0 ? tinta : gris, x, 0.5, 0.13)));
  ventana.add(mesh(new RoundedBoxGeometry(1.1, 0.55, 0.05, 3, 0.04), tinta, -0.34, 0.04, 0.09));
  ventana.add(mesh(new RoundedBoxGeometry(0.5, 0.09, 0.04, 2, 0.02), gris, 0.62, 0.2, 0.09));
  ventana.add(mesh(new RoundedBoxGeometry(0.42, 0.09, 0.04, 2, 0.02), gris, 0.58, 0.04, 0.09));
  ventana.add(mesh(new RoundedBoxGeometry(0.5, 0.14, 0.05, 3, 0.06), material('#f0b8be', 0.3, 0.7), -0.5, -0.4, 0.09));
  ventana.add(mesh(new RoundedBoxGeometry(0.9, 0.08, 0.04, 2, 0.02), gris, 0.22, -0.4, 0.09));

  const flecha = new Shape();
  [[0, 0], [0, -1.05], [0.25, -0.82], [0.43, -1.2], [0.58, -1.13], [0.4, -0.76], [0.72, -0.76]].forEach(([x, y], i) => (i ? flecha.lineTo(x, y) : flecha.moveTo(x, y)));
  const gFlecha = new ExtrudeGeometry(flecha, { depth: 0.09, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3 });
  gFlecha.translate(-0.3, 0.55, -0.05);
  const cursor = mesh(gFlecha, material('#14161d', 0.32, 0.7));

  const movil = new Group();
  movil.add(mesh(new RoundedBoxGeometry(0.74, 1.46, 0.1, 5, 0.12), material('#1b1e27', 0.3, 0.7)));
  movil.add(mesh(new RoundedBoxGeometry(0.64, 1.34, 0.03, 4, 0.08), material('#e8eefc', 0.5, 0.3), 0, 0, 0.05));
  movil.add(mesh(new RoundedBoxGeometry(0.5, 0.42, 0.03, 3, 0.05), tinta, 0, 0.36, 0.075));
  movil.add(mesh(new RoundedBoxGeometry(0.46, 0.07, 0.02, 2, 0.02), gris, 0, -0.04, 0.075));
  movil.add(mesh(new RoundedBoxGeometry(0.34, 0.07, 0.02, 2, 0.02), gris, -0.06, -0.18, 0.075));
  movil.add(mesh(new RoundedBoxGeometry(0.46, 0.15, 0.03, 3, 0.07), material('#f0b8be', 0.3, 0.7), 0, -0.45, 0.075));

  const gota = new LatheGeometry([[0, -0.95], [0.08, -0.72], [0.22, -0.42], [0.4, -0.12], [0.5, 0.15], [0.47, 0.4], [0.3, 0.6], [0.1, 0.69], [0, 0.7]].map(([r, y]) => new Vector2(r, y)), 48);
  const pin = new Group();
  pin.add(mesh(gota, material('#e8838f', 0.26, 0.85)));
  const ojo = mesh(new SphereGeometry(0.2, 32, 24), perla, 0, 0.17, 0.34);
  ojo.scale.set(1, 1, 0.55);
  pin.add(ojo);

  const estrella = new Shape();
  for (let i = 0; i < 10; i++) {
    const ang = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.27 : 0.6;
    const x = Math.cos(ang) * r, y = Math.sin(ang) * r;
    if (i) estrella.lineTo(x, y); else estrella.moveTo(x, y);
  }
  const gEstrella = new ExtrudeGeometry(estrella, { depth: 0.14, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 5 });
  gEstrella.translate(0, 0, -0.07);
  const dorado = material('#f7c948', 0.25, 0.9);

  const burbuja = new Group();
  burbuja.add(mesh(new RoundedBoxGeometry(1.4, 0.92, 0.2, 5, 0.32), cielo));
  const cola = mesh(new ConeGeometry(0.2, 0.38, 24), cielo, -0.42, -0.55, 0);
  cola.rotation.z = Math.PI - 0.45; cola.scale.z = 0.55;
  burbuja.add(cola);
  [-0.26, 0, 0.26].forEach((x) => burbuja.add(mesh(new SphereGeometry(0.075, 20, 14), tinta, x, 0, 0.11)));

  anade(ventana, 3.3, 1.35, -0.7, 0.5, [0.1, 0.22, 0.04], [0.12, -0.4, 0.05]);
  anade(cursor, 2.55, 0.62, 0.9, 0.7, [0.06, 0.18, 0.05], [0.1, -0.35, 0.08]);
  anade(movil, -3.55, 1.45, -1.1, 0.42, [0.08, 0.25, 0.05], [0.08, 0.4, -0.12]);
  anade(new Mesh(gEstrella, dorado), 1.15, 2.05, -1.5, 0.5, [0.1, 0.45, 0.08], [0, 0, 0.12]);
  anade(burbuja, -1.9, 2.3, -2.0, 0.4, [0.08, 0.25, 0.05], [0.05, 0.3, 0.05]);
  anade(pin, 3.75, -0.2, 0.4, 0.45, [0.06, 0.3, 0.05], [0.1, -0.3, 0.12]);
  const e2 = new Mesh(gEstrella, dorado); e2.scale.setScalar(0.5);
  anade(e2, -4.5, 0.95, -1.6, 0.55, [0.1, 0.4, 0.1], [0, 0.2, -0.15]);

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
