const VERTICE = `attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }`;

const FRAGMENTO = `
precision mediump float;
uniform vec2 uRes;
uniform float uT;
uniform float uS;
uniform vec2 uM;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float h1(float x){ return fract(sin(x * 127.1 + 31.7) * 43758.5453); }
float n(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0)), f.x), f.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++){ v += a * n(p); p = p * 2.02 + 7.3; a *= 0.5; }
  return v;
}
float trafico(float pos, float linea, float velocidad){
  float dir = h1(linea + 9.0) > 0.5 ? 1.0 : -1.0;
  float largo = 11.0;
  float cabeza = uT * velocidad * dir + h1(linea) * 40.0;
  float u = mod((pos - cabeza) * dir, largo);
  return exp(-u * 1.1) * smoothstep(0.0, 0.35, largo - u);
}
void main(){
  float m = min(uRes.x, uRes.y);
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / m;
  float t = uT;
  vec2 q = p * 1.1 + vec2(0.0, uS * 0.0003);
  float w1 = fbm(q * 1.3 + vec2(t * 0.035, -t * 0.025) + fbm(q * 1.9 - t * 0.03));
  float w2 = fbm(q * 0.9 + vec2(-t * 0.025, t * 0.032) + 5.0);
  vec3 azul = vec3(0.169, 0.29, 0.62);
  vec3 vivo = vec3(0.22, 0.38, 0.9);
  vec3 col = vec3(1.0);
  col = mix(col, vec3(0.82, 0.88, 1.0), smoothstep(0.28, 0.78, w1) * 0.8);
  col = mix(col, vec3(0.9, 0.87, 1.0), smoothstep(0.42, 0.85, w2) * 0.6);

  float esc = 5.2;
  vec2 g = p * esc + vec2(0.0, uS * 0.0007);
  vec2 id = floor(g);
  vec2 f = fract(g);
  vec2 d = abs(f - 0.5);
  float lx = smoothstep(0.482, 0.5, d.x);
  float ly = smoothstep(0.482, 0.5, d.y);
  float linea = max(lx, ly);

  float celda = h(id);
  float ventana = step(0.5, celda) * (0.5 + 0.5 * sin(t * 0.55 + celda * 40.0)) * (1.0 - linea);
  col = mix(col, azul, ventana * 0.09);

  float zona = smoothstep(0.15, 0.65, fbm(p * 1.5 + vec2(-t * 0.03, t * 0.022)));
  vec2 pm = p - uM;
  float luz = exp(-dot(pm, pm) * 6.0);
  col = mix(col, azul, linea * (0.11 + 0.13 * zona + 0.3 * luz));

  float fy = floor(g.y + 0.5);
  float fx = floor(g.x + 0.5);
  float cy = 1.0 - smoothstep(0.0, 0.045, abs(g.y - fy));
  float cx = 1.0 - smoothstep(0.0, 0.045, abs(g.x - fx));
  float actY = step(0.4, h1(fy + 1.7));
  float actX = step(0.4, h1(fx + 5.3));
  float pulso = cy * actY * trafico(g.x, fy, 0.7 + h1(fy + 2.0) * 0.9)
              + cx * actX * trafico(g.y, fx + 100.0, 0.6 + h1(fx + 4.0) * 0.9);
  col = mix(col, vivo, clamp(pulso, 0.0, 1.0) * 0.6);

  vec2 nodo = abs(f - 0.5);
  float cruce = exp(-dot(0.5 - nodo, 0.5 - nodo) * 220.0);
  col = mix(col, azul, cruce * (0.16 + 0.3 * luz));
  col = mix(col, vec3(0.8, 0.86, 1.0), luz * 0.22);
  gl_FragColor = vec4(col, 1.0);
}`;

export interface FondoVivo {
  pausada: boolean;
  pausar(): void;
  reanudar(): void;
}

export function iniciarFondo(lienzo: HTMLCanvasElement, reducir: boolean): FondoVivo | null {
  const gl = lienzo.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const compilar = (tipo: number, fuente: string) => {
    const s = gl.createShader(tipo);
    if (!s) return null;
    gl.shaderSource(s, fuente);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const v = compilar(gl.VERTEX_SHADER, VERTICE);
  const f = compilar(gl.FRAGMENT_SHADER, FRAGMENTO);
  const prog = gl.createProgram();
  if (!v || !f || !prog) return null;
  gl.attachShader(prog, v);
  gl.attachShader(prog, f);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const uRes = gl.getUniformLocation(prog, 'uRes');
  const uT = gl.getUniformLocation(prog, 'uT');
  const uS = gl.getUniformLocation(prog, 'uS');
  const uM = gl.getUniformLocation(prog, 'uM');

  const tactil = matchMedia('(hover: none)').matches;
  const escala = tactil ? 0.4 : 0.5;
  const objetivo = { x: 2, y: 2 };
  const actual = { x: 2, y: 2 };
  let ancho = 0;
  let alto = 0;
  const medir = () => {
    ancho = Math.max(2, Math.round(innerWidth * escala));
    alto = Math.max(2, Math.round(innerHeight * escala));
    lienzo.width = ancho;
    lienzo.height = alto;
    gl.viewport(0, 0, ancho, alto);
  };
  medir();
  addEventListener('resize', medir);
  addEventListener('pointermove', (e) => {
    objetivo.x = (e.clientX - innerWidth / 2) / innerHeight;
    objetivo.y = -(e.clientY - innerHeight / 2) / innerHeight;
  }, { passive: true });

  let pausada = reducir;
  let inicio = performance.now();
  let acumulado = 0;
  let marca = inicio;
  let raf = 0;
  const pintar = (ahora: number) => {
    if (!pausada) acumulado += (ahora - marca) / 1000;
    marca = ahora;
    actual.x += (objetivo.x - actual.x) * 0.06;
    actual.y += (objetivo.y - actual.y) * 0.06;
    gl.uniform2f(uRes, ancho, alto);
    gl.uniform1f(uT, acumulado + 20);
    gl.uniform1f(uS, scrollY);
    gl.uniform2f(uM, actual.x, actual.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const bucle = (ahora: number) => {
    pintar(ahora);
    raf = pausada || document.hidden ? 0 : requestAnimationFrame(bucle);
  };
  const arrancar = () => {
    if (raf || pausada || document.hidden) return;
    marca = performance.now();
    raf = requestAnimationFrame(bucle);
  };
  document.addEventListener('visibilitychange', arrancar);
  pintar(inicio);
  if (!reducir) {
    addEventListener('scroll', () => { if (pausada) pintar(performance.now()); }, { passive: true });
    arrancar();
  }

  return {
    get pausada() { return pausada; },
    pausar() { pausada = true; },
    reanudar() { if (reducir) return; pausada = false; arrancar(); },
  };
}
