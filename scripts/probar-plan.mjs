import puppeteer from 'puppeteer-core';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
mkdirSync('capturas',{recursive:true});
const browser = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
try {
 const page=await browser.newPage();
 await page.setRequestInterception(true);
 page.on('request',req=>req.url().startsWith('http://127.0.0.1:4173/') || req.url().startsWith('data:') ? req.continue() : req.abort());
 page.on('pageerror', e=>console.error(e.message));
 for(const lang of ['es','ca','en']){
  for(const width of [390,1440,320,768,1024]){
   await page.setViewport({width,height:920});
   await page.goto('http://127.0.0.1:4173/'+(lang==='es'?'':lang+'/'));
   await page.waitForSelector('[data-plan]:not([hidden])',{timeout:5000});
   await page.evaluate(()=>document.fonts.ready);
   if(width===390||width===1440){
     await new Promise(resolve=>setTimeout(resolve,2200));
     await page.screenshot({path:'capturas/'+lang+'-'+width+'.png'});
   }
   if(width===390 || width===320){
     await page.click('.abrir-nav');
     assert.ok(await page.$('.cabecera[data-open]'));
     await page.keyboard.press('Escape');
     assert.equal(await page.$('.cabecera[data-open]'),null);
   }
   const test=await page.evaluate(()=>{
    for(const btn of document.querySelectorAll('.dispositivo')){
      btn.click();
      if(getComputedStyle(btn.closest('article').querySelector('.pantalla-movil')).visibility!=='visible') throw Error('Phone preview');
      btn.click();
    }
    if(getComputedStyle(document.documentElement).getPropertyValue('--cal').trim()!=='#ed5a2c')throw Error('Missing palette');
    if(getComputedStyle(document.querySelector('.pantalla-movil')).visibility!=='hidden')throw Error('Desktop view');
    const form=document.querySelector('[data-plan]');
    const fields=[...form.querySelectorAll('select')];
    const result=form.querySelector('[data-result]');
    const link=form.querySelector('[data-summary]');
    const choose=(field,i)=>{field.selectedIndex=i;field.dispatchEvent(new Event('change',{bubbles:true}))};
    document.querySelector('[data-package="2"]').click();
    if(!form.querySelector('.subtotal').textContent.includes('599 €'))throw Error('Live total');
    form.requestSubmit();
    if (!result.querySelector('output').textContent.includes('599 €')) throw Error('Package selection failed');
    fields.forEach(field=>choose(field,1));
    form.requestSubmit();
    const url=new URL(link.href);
    const valid=!result.hidden && fields.length===4 && fields.every(f=>url.searchParams.get('text').includes(f.value)) && url.hostname==='wa.me';
    choose(fields[1],2);
    const reset=result.hidden&&!link.hasAttribute('href');
    form.requestSubmit();
    const updated=new URL(link.href).searchParams.get('text').includes(fields[1].value);
    for(const [i,base] of [349,599,899,449].entries()){
      choose(fields[1],i+1);
      choose(fields[3],i+1);
      for(const extra of form.querySelectorAll('input')) extra.checked=true;
      form.requestSubmit();
      const quote=result.querySelector('output').textContent;
      const msg=new URL(link.href).searchParams.get('text');
      if(!quote.includes((base+749)+' €')||!msg.includes(quote)||(i&&!quote.includes([0,19,39,69][i]+' €/'))|| (i===3&&!quote.includes(form.dataset.from))) throw Error(quote);
    }
    return {valid,reset,updated,overflow:document.documentElement.scrollWidth-innerWidth};
   });
   if(width===390){
     const validPdf=await page.evaluate(async()=>{
      let blob;
      const create=URL.createObjectURL;
      const click=HTMLAnchorElement.prototype.click;
      try{
       HTMLAnchorElement.prototype.click=()=>{};
       URL.createObjectURL=b=>{blob=b;return 'blob:test'};
       document.querySelector('[data-pdf]').click();
       const pdf=await blob.text();
       const xref=Number(pdf.split('startxref\n')[1].split('\n')[0]);
       return pdf.startsWith('%PDF-1.4') && pdf.slice(xref,xref+4)==='xref' && pdf.includes('31313938') && pdf.includes('36392080');
      }finally{URL.createObjectURL=create; HTMLAnchorElement.prototype.click=click}
     });
     assert.ok(validPdf,'PDF '+lang);
   }
   console.log(lang,width,test);
   if(test.overflow>1) console.log('layout',width,await page.evaluate(()=>[...document.querySelectorAll('body *')].filter(el=>el.getBoundingClientRect().right>innerWidth+1).slice(0,10).map(el=>[el.tagName,el.className.toString().slice(0,30),Math.ceil(el.getBoundingClientRect().right-innerWidth)])));
   assert.ok(test.valid&&test.reset&&test.updated&&test.overflow<=1);
  }
 }
 await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
 for(const width of [360,1280]){
  await page.setViewport({width,height:855});
  for(const path of ['','diseno-web','rediseno-web','posicionamiento-google','mantenimiento-web','proyectos/maite-vicente','proyectos/fisioymes','diseno-web-psicologos','revision-web-gratis']){
    await page.goto('http://127.0.0.1:4173/'+path);
    const overflow=await page.evaluate(async()=>{await document.fonts.ready;return document.documentElement.scrollWidth-innerWidth});
    console.log(path,width,overflow);
    assert.ok(overflow<=1,path+' overflows at '+width);
  }
 }
}finally{await browser.close()}
