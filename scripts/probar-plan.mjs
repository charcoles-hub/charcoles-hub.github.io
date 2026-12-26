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
   const test=await page.evaluate(()=>{
    const form=document.querySelector('[data-plan]');
    const fields=[...form.querySelectorAll('select')];
    const result=form.querySelector('[data-result]');
    const link=form.querySelector('[data-summary]');
    const choose=(field,i)=>{field.selectedIndex=i;field.dispatchEvent(new Event('change',{bubbles:true}))};
    document.querySelector('[data-package="2"]').click();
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
   console.log(lang,width,test);
   assert.ok(test.valid&&test.reset&&test.updated&&test.overflow<=1);
  }
 }
}finally{await browser.close()}
