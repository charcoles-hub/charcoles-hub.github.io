export type Objetos3D = { destruir: () => void };

type Pieza = {
  malla: import('three').Object3D;
  x: number; y: number; z: number;
  vel: number; fase: number; rx: number; ry: number; nace: number;
};

export async function iniciarObjetos3D(portada: HTMLElement, reducir: boolean): Promise<Objetos3D | null> {
  const probe = document.createElement('canvas');
  if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) return null;

  const [{ WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, MeshPhysicalMaterial, SphereGeometry, TorusGeometry, CapsuleGeometry, PMREMGenerator, Fog, Color, DirectionalLight, MathUtils }, { RoundedBoxGeometry }, { RoomEnvironment }] = await Promise.all([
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
  const anade = (malla: import('three').Object3D, x: number, y: number, z: number, vel: number, rx: number, ry: number, giro: [number, number, number]) => {
    malla.position.set(x, y, z);
    malla.rotation.set(...giro);
    malla.scale.setScalar(0.001);
    grupo.add(malla);
    piezas.push({ malla, x, y, z, vel, fase: Math.random() * 6.28, rx, ry, nace: piezas.length * 0.14 });
  };

  anade(new Mesh(new RoundedBoxGeometry(1.8, 1.15, 0.22, 5, 0.13), material('#2b4a9e', 0.26, 0.8)), 3.35, 1.45, -0.6, 0.5, 0.05, 0.08, [0.35, -0.45, 0.12]);
  anade(new Mesh(new SphereGeometry(0.58, 48, 32), material('#f6f7fb', 0.22, 0.9)), 1.35, 2.05, -1.6, 0.42, 0.02, 0.04, [0, 0, 0]);
  anade(new Mesh(new TorusGeometry(0.62, 0.21, 32, 72), material('#b9c6f5', 0.3, 0.7)), -3.7, 1.55, -1.2, 0.36, 0.09, 0.06, [0.9, 0.4, 0]);
  anade(new Mesh(new CapsuleGeometry(0.28, 1.05, 12, 28), material('#f0b8be', 0.3, 0.7)), 4.0, -0.35, 0.5, 0.46, 0.04, 0.1, [0.2, 0.3, 1.1]);
  anade(new Mesh(new RoundedBoxGeometry(1.15, 0.78, 0.18, 5, 0.1), material('#a9c9e8', 0.3, 0.6)), -2.35, 2.3, -2.2, 0.4, 0.07, 0.05, [-0.3, 0.5, -0.2]);
  anade(new Mesh(new SphereGeometry(0.3, 40, 28), material('#2b4a9e', 0.2, 0.9)), 2.25, 0.55, 1.3, 0.62, 0.02, 0.03, [0, 0, 0]);
  anade(new Mesh(new RoundedBoxGeometry(0.95, 0.95, 0.95, 5, 0.2), material('#ffffff', 0.28, 0.8)), -4.4, 0.15, -2.3, 0.33, 0.06, 0.07, [0.5, 0.7, 0.2]);

  let ancho = 1, alto = 1;
  const medir = () => {
    ancho = portada.clientWidth; alto = portada.clientHeight;
    renderer.setSize(ancho, alto, false);
    camara.aspect = ancho / alto;
    const k = MathUtils.clamp(camara.aspect / 1.6, 0.62, 1.2);
    grupo.scale.setScalar(1);
    grupo.userData.k = k;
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
    const dt = Math.min(0.05, (ahora - tPrev) / 1000);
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
      p.malla.scale.setScalar(Math.max(0.001, nace));
      p.malla.position.set(p.x * k, p.y + (reducir ? 0 : Math.sin(t * p.vel + p.fase) * 0.14), p.z);
      if (!reducir) { p.malla.rotation.x += p.rx * dt; p.malla.rotation.y += p.ry * dt; }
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
