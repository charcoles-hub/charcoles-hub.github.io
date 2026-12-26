// Standalone proof of the Spanish homepage. No analytics, motion or deployment.
import { readFileSync as read, writeFileSync, mkdirSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import puppeteer from 'puppeteer-core';

const data = path => {
  const mime = {woff2:'font/woff2',webp:'image/webp',jpg:'image/jpeg',png:'image/png',svg:'image/svg',avif:'image/avif'}[path.split('.').pop()];
  return mime ? 'data:'+mime+';base64,'+read('dist'+path).toString('base64') : path;
};
const inlineCSS = css => css.replace(/url\(["']?(\/[^)'"]+)["']?\)/g,(_,p)=>'url('+data(p)+')');
const plan = read('src/components/Plan.astro','utf8').split('<script>')[1].split('</script>')[0];
let html = read('dist/index.html','utf8')
  .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'')
  .replace(/<link\b[^>]*>/gi,tag=>{
    const css = tag.match(/href="(\/[^"]+\.css)"/);
    return css ? '<style>'+inlineCSS(read('dist'+css[1],'utf8'))+'</style>' : '';
  })
  .replace(/<style([^>]*)>([\s\S]*?)<\/style>/g,(_,attrs,css)=>'<style'+attrs+'>'+inlineCSS(css)+'</style>')
  .replace(/\s(?:srcset|sizes)="[^"]*"/gi,'')
  .replace(/src="(\/[^"]+)"/g,(_,p)=>'src="'+data(p)+'"')
  .replace(/href="\//g,'href="https://sergiogarciaweb.com/')
  .replace('</head>','<meta name="robots" content="noindex"><style>[data-pausa-fondo],.menu-toggle,button[aria-controls]{display:none!important}</style></head>')
  .replace('</body>',()=>'<script type="module">'+stripTypeScriptTypes(plan)+'</script></body>');
mkdirSync('vista',{recursive:true});
const file=resolve('vista/Sergio-Garcia-Web.html');
writeFileSync(file,html);
const browser=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
try {
 const page=await browser.newPage();
 await page.goto(pathToFileURL(file).href);
 await page.waitForSelector('[data-plan]:not([hidden])',{timeout:5000});
 await page.evaluate(async()=>{
   await document.fonts.ready;
   const img = document.querySelector('.ventana img');
   await img.decode();
   if(!img.naturalWidth || getComputedStyle(document.querySelector('.portada')).display!=='grid') throw Error('Missing cover assets');
 });
} finally { await browser.close(); }
