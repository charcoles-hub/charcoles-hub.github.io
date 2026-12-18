import puppeteer from 'puppeteer-core';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Uso: node scripts/generar-imagenes.mjs
// Genera desde public/favicon.svg y las fuentes de public/fonts:
//   - public/og.jpg            (1200×630, la imagen al compartir la web)
//   - public/apple-touch-icon.png (180×180)
//   - public/favicon.ico       (32×32, PNG dentro de un contenedor ICO)
// Si cambia el titular de la portada o la marca, se vuelve a ejecutar.

const raiz = fileURLToPath(new URL('..', import.meta.url));
const publico = `${raiz}public/`;

const CANDIDATOS = [
  process.env.CHROMIUM,
  '/opt/pw-browsers/chromium-1194/chrome-linux/chrome',
  '/usr/bin/chromium',
  '/usr/bin/google-chrome',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',
].filter(Boolean);
const navegador = CANDIDATOS.find((c) => existsSync(c));
if (!navegador) {
  console.error('No encuentro un Chromium. Pásalo con CHROMIUM=<ruta>.');
  process.exit(1);
}

// Todo va incrustado como data: URI: una página creada con setContent no puede
// cargar file:// y, sin esto, salen las fuentes del sistema y la captura vacía.
const datos = (ruta, tipo) => `data:${tipo};base64,${readFileSync(ruta).toString('base64')}`;
const fuentes = `
  @font-face { font-family: 'Archivo'; font-weight: 100 900; src: url('${datos(`${publico}fonts/archivo-latin-var.woff2`, 'font/woff2')}') format('woff2'); }
  @font-face { font-family: 'Bricolage Grotesque'; font-weight: 200 800; src: url('${datos(`${publico}fonts/bricolage-grotesque-latin-opsz.woff2`, 'font/woff2')}') format('woff2'); }
  @font-face { font-family: 'Newsreader'; font-style: italic; font-weight: 200 800; src: url('${datos(`${publico}fonts/newsreader-latin-italic-var.woff2`, 'font/woff2')}') format('woff2'); }
`;
const ventana = datos(`${raiz}src/assets/posters/fisioymes-full.png`, 'image/png');
const movil = datos(`${raiz}src/assets/posters/maite-movil.png`, 'image/png');

const og = `<!doctype html><html><head><meta charset="utf-8"><style>
  ${fuentes}
  * { box-sizing: border-box; margin: 0; }
  html, body { width: 1200px; height: 630px; overflow: hidden; }
  body {
    position: relative; font-family: 'Archivo', sans-serif; color: #0f1115;
    background:
      radial-gradient(60% 70% at 88% 18%, rgb(219 229 255 / 0.95), transparent 70%),
      radial-gradient(45% 55% at 70% 100%, rgb(255 235 240 / 0.9), transparent 70%),
      radial-gradient(40% 50% at 0% 100%, rgb(230 247 242 / 0.8), transparent 70%),
      #fff;
  }
  .curvas { position: absolute; inset: 0; opacity: 0.55; }
  .texto { position: absolute; left: 72px; top: 64px; bottom: 60px; width: 640px; display: flex; flex-direction: column; }
  .marca { display: flex; align-items: baseline; gap: 14px; font-size: 26px; }
  .marca b { font-family: 'Bricolage Grotesque'; font-weight: 700; letter-spacing: -0.02em; }
  .marca span { color: #2b303c; font-size: 20px; }
  h1 { margin-top: auto; font-family: 'Bricolage Grotesque'; font-weight: 700; font-size: 96px; line-height: 0.95; letter-spacing: -0.045em; }
  h1 em { font-family: 'Newsreader'; font-style: italic; font-weight: 400; font-size: 1.06em; letter-spacing: -0.025em; color: #2b4a9e; }
  .pie { margin-top: 44px; display: flex; align-items: center; gap: 18px; font-size: 22px; color: #2b303c; }
  .pie strong { padding: 12px 22px; border-radius: 14px; background: #2b4a9e; color: #fff; font-weight: 600; font-size: 20px; }
  .ventana {
    position: absolute; right: -40px; top: 92px; width: 470px; height: 330px; border-radius: 18px; overflow: hidden;
    background: #fff; border: 1px solid rgb(43 74 158 / 0.25);
    box-shadow: 0 40px 80px -30px rgb(20 40 100 / 0.45), 0 0 0 8px rgb(255 255 255 / 0.55);
    transform: perspective(1400px) rotateY(-14deg) rotateX(4deg);
  }
  .ventana i { display: block; height: 26px; background: #eef1f7; border-bottom: 1px solid #dde2ec; }
  .ventana img { display: block; width: 100%; height: calc(100% - 26px); object-fit: cover; object-position: top; }
  .movil {
    position: absolute; right: 250px; top: 262px; width: 190px; height: 390px; border-radius: 30px; padding: 9px;
    background: #15181f; box-shadow: 0 40px 70px -24px rgb(20 30 60 / 0.55);
    transform: perspective(1400px) rotateY(-10deg) rotateZ(-3deg);
  }
  .movil img { display: block; width: 100%; height: 100%; border-radius: 22px; object-fit: cover; object-position: top; }
</style></head><body>
  <svg class="curvas" viewBox="0 0 1200 630" fill="none" stroke="#9fb0d8" stroke-width="1.2" aria-hidden="true">
    <path d="M-20 120 C 180 60, 320 200, 520 140 S 860 40, 1220 150"/>
    <path d="M-20 210 C 160 150, 340 300, 560 230 S 900 130, 1220 250"/>
    <path d="M-20 520 C 200 470, 360 600, 600 540 S 960 450, 1220 560"/>
    <path d="M-20 600 C 220 560, 420 660, 660 610 S 1000 540, 1220 620"/>
    <path d="M780 -20 C 740 120, 900 200, 860 330 S 760 520, 840 650"/>
  </svg>
  <div class="texto">
    <div class="marca"><b>Sergio García</b><span>Diseño y desarrollo web</span></div>
    <h1>Diseño webs para que <em>te elijan a ti.</em></h1>
    <div class="pie"><strong>sergiogarciaweb.com</strong><span>Webs a medida, con trato directo</span></div>
  </div>
  <div class="ventana"><i></i><img src="${ventana}" alt=""></div>
  <div class="movil"><img src="${movil}" alt=""></div>
</body></html>`;

const svg = readFileSync(`${publico}favicon.svg`, 'utf8');
// El icono de iOS va a sangre: iOS ya le pone las esquinas redondeadas.
const svgCuadrado = svg.replace(/rx="[\d.]+"/, 'rx="0"');
const icono = (s, tam) => `<!doctype html><html><head><style>*{margin:0}body{width:${tam}px;height:${tam}px;background:transparent}svg{display:block;width:${tam}px;height:${tam}px}</style></head><body>${s}</body></html>`;

const b = await puppeteer.launch({ executablePath: navegador, headless: true, args: ['--no-sandbox'] });
const p = await b.newPage();

await p.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
await p.setContent(og, { waitUntil: 'load' });
await p.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0));
await p.evaluate(async () => { await document.fonts.ready; });
// JPEG y no PNG: WhatsApp no siempre enseña la vista previa si pasa de ~300 KB.
await p.screenshot({ path: `${publico}og.jpg`, type: 'jpeg', quality: 86 });

await p.setViewport({ width: 180, height: 180, deviceScaleFactor: 1 });
await p.setContent(icono(svgCuadrado, 180));
await p.screenshot({ path: `${publico}apple-touch-icon.png`, type: 'png' });

await p.setViewport({ width: 32, height: 32, deviceScaleFactor: 1 });
await p.setContent(icono(svg, 32));
const png32 = await p.screenshot({ type: 'png', omitBackground: true });
await b.close();

// Contenedor ICO con un único PNG de 32×32 (formato admitido desde Windows Vista).
const cabecera = Buffer.alloc(22);
cabecera.writeUInt16LE(0, 0); // reservado
cabecera.writeUInt16LE(1, 2); // tipo: icono
cabecera.writeUInt16LE(1, 4); // número de imágenes
cabecera.writeUInt8(32, 6); // ancho
cabecera.writeUInt8(32, 7); // alto
cabecera.writeUInt8(0, 8); // paleta
cabecera.writeUInt8(0, 9); // reservado
cabecera.writeUInt16LE(1, 10); // planos
cabecera.writeUInt16LE(32, 12); // bits por píxel
cabecera.writeUInt32LE(png32.length, 14); // tamaño de la imagen
cabecera.writeUInt32LE(22, 18); // desplazamiento
writeFileSync(`${publico}favicon.ico`, Buffer.concat([cabecera, png32]));

console.log('Listo: og.jpg, apple-touch-icon.png y favicon.ico en public/.');
