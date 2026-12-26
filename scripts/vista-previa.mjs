// Standalone proof of the Spanish homepage. No analytics or deployment.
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
const plan = read('src/scripts/presupuesto.ts','utf8')+'\n'+read('src/scripts/estudio.ts','utf8')+'\n'+read('src/components/Plan.astro','utf8').split('<script>')[1].split('</script>')[0].replace(/import \{ crearPDF \} from .*?;/,'');
const buildPage = (route) => read('dist'+route+'index.html','utf8')
  .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'')
  .replace(/<link\b[^>]*>/gi,tag=>{
    const css = tag.match(/href="(\/[^"]+\.css)"/);
    return css ? '<style>'+inlineCSS(read('dist'+css[1],'utf8'))+'</style>' : '';
  })
  .replace(/<style([^>]*)>([\s\S]*?)<\/style>/g,(_,attrs,css)=>'<style'+attrs+'>'+inlineCSS(css)+'</style>')
  .replace(/\s(?:srcset|sizes)="[^"]*"/gi,'')
  .replace(/src="(\/[^"]+)"/g,(_,p)=>'src="'+data(p)+'"')
  .replace(/href="\//g,'href="https://sergiogarciaweb.com/')
  .replace('</head>','<link rel="icon" href="'+data('/favicon.svg')+'"><meta name="robots" content="noindex"></head>')
  .replace('</body>',()=>'<script type="module">'+stripTypeScriptTypes(plan)+'</script></body>');
// Navegación local de la muestra. Las páginas ajenas a esta selección se abren en el sitio público.
const pages = Object.fromEntries(['proyectos/maite-vicente','proyectos/fisioymes','diseno-web','rediseno-web','mantenimiento-web','posicionamiento-google'].map(slug=>['/'+slug+'/',buildPage('/'+slug+'/')]));
function viewer(pages) {
 const base='https://sergiogarciaweb.com';
 let panel;
 let origin;
 function intercept(doc){
   doc.addEventListener('click',e=>{
    const a=e.target.closest('a');
    if(!a || e.ctrlKey || e.metaKey || a.target==='_blank' || !a.getAttribute('href')?.startsWith(base+'/'))return;
    const url=new URL(a.href);
    if(url.pathname!=='/' && !pages[url.pathname]){a.target='_blank';a.rel='noopener';return}
    e.preventDefault();
    if(!panel) origin=a;
    location.hash=url.pathname==='/'?url.hash:'#vista='+url.pathname;
   });
 }
 function render(){
   const path=location.hash.slice(7);
   if(panel){panel.remove();panel=null;document.documentElement.style.overflow='';origin?.focus({preventScroll:true})}
   if(!location.hash.startsWith('#vista=')||!pages[path])return;
   document.documentElement.style.overflow='hidden';
   panel=document.createElement('div');
   panel.style.cssText='position:fixed;inset:0;z-index:10000;background:#faf9f5;display:grid;grid-template-rows:44px 1fr';
   const back=document.createElement('button');
   back.style.cssText='border:0;background:#24251e;color:white;font:16px system-ui;cursor:pointer';
   back.textContent='← Volver a la portada';
   back.onclick=()=>{location.hash='inicio'};
   const frame=document.createElement('iframe');
   frame.style.cssText='width:100%;height:100%;border:0;min-height:0';
   frame.title='Vista previa';
   frame.onload=()=>intercept(frame.contentDocument);
   frame.srcdoc=pages[path];
   panel.append(back,frame);document.body.append(panel);back.focus();
 }
 intercept(document);
 window.addEventListener('hashchange',()=>{
   if(!document.startViewTransition||matchMedia('(prefers-reduced-motion: reduce)').matches){render();return}
   document.startViewTransition(async()=>{
     render();
     const frame=panel?.querySelector('iframe');
     if(frame)await new Promise(resolve=>{frame.addEventListener('load',resolve,{once:true});setTimeout(resolve,350)});
   });
 });
 render();
}
const inline='<'+'script>('+viewer.toString()+')('+JSON.stringify(pages).replaceAll('<','\\u003c')+')</'+'script>';
const html=buildPage('/').replace('</body>',()=>inline+'</body>');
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
 await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
 for (const path of Object.keys(pages)) {
 await page.evaluate(path=>{location.hash='vista='+path},path);
 await page.waitForSelector('iframe',{timeout:3500});
 await page.waitForFunction(()=>document.querySelector('iframe')?.contentDocument?.querySelector('h1'),{timeout:5000});
 await page.evaluate(()=>document.querySelector('body > div:last-child > button').click());
 await page.waitForSelector('iframe',{hidden:true,timeout:3500});
 }
} finally { await browser.close(); }
