const VERTICE = `attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }`;

const FRAGMENTO = `
precision mediump float;
uniform vec2 uRes;
uniform float uT;
uniform float uS;
uniform vec2 uM;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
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
void main(){
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  float t = uT * 0.045;
  vec2 q = p * 1.25 + vec2(0.0, uS * 0.00035);
  float w = fbm(q + vec2(t, -t * 0.7) + fbm(q * 1.7 - t));
  vec3 azul = vec3(0.169, 0.29, 0.62);
  vec3 col = vec3(1.0);
  col = mix(col, vec3(0.86, 0.9, 1.0), smoothstep(0.32, 0.82, w) * 0.6);
  vec2 g = p * 8.0 + vec2(t * 3.0, uS * 0.0008);
  vec2 d = abs(fract(g) - 0.5);
  float linea = smoothstep(0.478, 0.5, max(d.x, d.y));
  float zona = smoothstep(0.42, 0.78, fbm(p * 2.2 + vec2(-t * 2.0, t * 1.4)));
  vec2 pm = p - uM;
  float luz = exp(-dot(pm, pm) * 7.0);
  col = mix(col, azul, linea * (0.035 + 0.15 * zona + 0.28 * luz));
  col = mix(col, vec3(0.78, 0.85, 1.0), luz * 0.16);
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
