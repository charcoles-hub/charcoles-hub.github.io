const VERTICE = `attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }`;

// highp es imprescindible: en móvil, mediump es de 16 bits y el hash con sin()*43758 se queda en 0.
// Con ruido plano no hay curvas de nivel y el fondo se ve liso.
const FRAGMENTO = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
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
  float m = min(uRes.x, uRes.y);
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / m;
  float t = uT;
  vec2 q = p * 1.05 + vec2(0.0, uS * 0.00035);
  vec2 w = vec2(fbm(q * 1.15 + vec2(t * 0.028, 0.0)), fbm(q * 1.15 + vec2(5.2, 1.3) - vec2(0.0, t * 0.024)));
  float F = fbm(q * 1.05 + 1.7 * w + vec2(0.0, t * 0.018));
  vec2 pm = p - uM;
  float luz = exp(-dot(pm, pm) * 5.5);
  F += luz * 0.1;

  vec3 azul = vec3(0.169, 0.29, 0.62);
  vec3 col = vec3(1.0);
  col = mix(col, vec3(0.86, 0.9, 1.0), smoothstep(0.28, 0.74, F) * 0.85);
  col = mix(col, vec3(0.93, 0.9, 1.0), smoothstep(0.48, 0.9, w.x) * 0.75);
  col = mix(col, vec3(1.0, 0.92, 0.94), smoothstep(0.52, 0.92, w.y) * 0.65);
  col = mix(col, vec3(0.9, 0.97, 0.95), smoothstep(0.6, 0.95, 1.0 - w.x) * 0.35);

  float v = F * 15.0;
  float fr = abs(fract(v) - 0.5);
  float fino = 1.0 - smoothstep(0.0, 0.05, 0.5 - fr);
  float idx = floor(v + 0.5);
  float mayor = step(mod(idx, 5.0), 0.5);
  float linea = fino * (0.08 + 0.05 * mayor + 0.08 * luz);
  col = mix(col, azul, linea);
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
  // Solo con ratón: con el dedo, el halo se quedaba pintado como un círculo donde se tocó por última vez.
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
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
