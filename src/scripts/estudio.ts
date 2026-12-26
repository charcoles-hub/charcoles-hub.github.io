// Los enlaces y el contenido permanecen accesibles sin JavaScript.
const header = document.querySelector<HTMLElement>('.cabecera');
const trigger = header?.querySelector<HTMLButtonElement>('.abrir-nav');
if(header && trigger){
  const show = (open:boolean) => {
    trigger.setAttribute('aria-expanded',String(open));
    header.toggleAttribute('data-open',open);
  };
  header.setAttribute('data-nav','');
  trigger.hidden=false;
  trigger.addEventListener('click',()=>show(!header.hasAttribute('data-open')));
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && header.hasAttribute('data-open')){show(false);trigger.focus()}
  });
  document.addEventListener('click',e=>{
    if(e.target instanceof Element && (!header.contains(e.target)||e.target.closest('a'))) show(false);
  });
  document.addEventListener('focusin',e=>{if(!header.contains(e.target as Node)) show(false)});
  matchMedia('(max-width:899px)').addEventListener('change',()=>show(false));
}
document.querySelectorAll<HTMLButtonElement>('.dispositivo').forEach(button=>{
  button.hidden=false;
  button.addEventListener('click',()=>{
    const active=button.closest('article')!.toggleAttribute('data-phone');
    button.setAttribute('aria-pressed',String(active));
  });
});
if('IntersectionObserver' in window){
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const reveal=new IntersectionObserver(entries=>{
    for(const entry of entries) if(entry.isIntersecting){
      if(!motion.matches && entry.boundingClientRect.top>0) entry.target.classList.add('entra');
      reveal.unobserve(entry.target);
    }
  });
  document.querySelectorAll('.opiniones figure,.ejemplos a,.acerca li,.visual__marco,.tarjeta').forEach(el=>reveal.observe(el));
  const links=Array.from(document.querySelectorAll<HTMLAnchorElement>('.menu a[href^="#"]'));
  const mark=new IntersectionObserver(entries=>{
    for(const entry of entries){
      const link=links.find(a=>a.hash==='#'+entry.target.id);
      if(entry.isIntersecting) link?.setAttribute('aria-current','location');
      else link?.removeAttribute('aria-current');
    }
  },{rootMargin:'-20% 0px -65% 0px'});
  links.forEach(a=>{const el=document.getElementById(a.hash.slice(1));if(el) mark.observe(el)});
}

// Interacciones ligeras y opcionales. Se conserva el desplazamiento del navegador.
const quiet=matchMedia('(prefers-reduced-motion: reduce)');
const fine=matchMedia('(hover:hover) and (pointer:fine)');
const canMove=()=>fine.matches && !quiet.matches;
const compact=()=>header?.classList.toggle('breve',scrollY>100);
compact();
window.addEventListener('scroll',compact,{passive:true});
document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach(button=>{
 const initial=button.textContent;
 let timer=0;
 button.hidden=false;
 button.addEventListener('click',async()=>{
   try{
    await navigator.clipboard.writeText(button.dataset.copy!);
    button.textContent='✓ '+button.dataset.ok;
   }catch{
    const range=document.createRange();
    const address=button.parentElement?.querySelector('a[href^="mailto"] small');
    if(address){range.selectNodeContents(address);getSelection()?.removeAllRanges();getSelection()?.addRange(range)}
    button.textContent=button.dataset.copy!;
   }
   clearTimeout(timer);
   timer=window.setTimeout(()=>button.textContent=initial,2600);
 });
});
document.querySelectorAll<HTMLElement>('.acciones .accion,.cabecera .boton').forEach(el=>{
 el.addEventListener('pointermove',e=>{
   if(!canMove())return;
   const box=el.getBoundingClientRect();
   el.style.translate=((e.clientX-box.left-box.width/2)*.045)+'px '+((e.clientY-box.top-box.height/2)*.09)+'px';
 });
 el.addEventListener('pointerleave',()=>el.style.translate='');
});
document.querySelectorAll<HTMLElement>('[data-explore]').forEach(card=>{
 const badge=document.createElement('span');
 badge.className='explorar';
 badge.setAttribute('aria-hidden','true');
 badge.textContent=card.dataset.explore!;
 card.append(badge);
 card.addEventListener('pointermove',e=>{
   if(!canMove())return;
   const box=card.getBoundingClientRect();
   const x=e.clientX-box.left,y=e.clientY-box.top;
   card.style.setProperty('--giro',((x/box.width-.5)*5)+'deg');
   card.style.setProperty('--inclinacion',((.5-y/box.height)*4)+'deg');
   badge.style.transform='translate3d('+(x-37)+'px,'+(y-37)+'px,0)';
   badge.classList.toggle('visible',y>86);
 });
 const reset=()=>{badge.classList.remove('visible');card.style.removeProperty('--giro');card.style.removeProperty('--inclinacion')};
 card.addEventListener('pointerleave',reset);
 card.addEventListener('click',reset);
 window.addEventListener('pageshow',reset);
});
document.querySelectorAll<HTMLElement>('.estudio .ficha a,.pie a:not(.marca)').forEach(link=>{
 link.addEventListener('pointerenter',e=>{
  const box=link.getBoundingClientRect();
  link.style.setProperty('--lado',e.clientX<box.left+box.width/2?'left':'right');
 });
});
document.querySelectorAll('details').forEach(details=>{
 const summary=details.querySelector('summary');
 if(!summary)return;
 let closing=false;
 summary.addEventListener('click',e=>{
  if(quiet.matches || !details.animate)return;
  e.preventDefault();
  if(closing)return;
  const open=details.open;
  const start=details.offsetHeight;
  details.open=!open;
  const end=details.offsetHeight;
  details.open=true;
  closing=true;
  details.style.overflow='hidden';
  const anim=details.animate([{height:start+'px'},{height:end+'px'}],{duration:225,easing:'ease-out'});
  const done=()=>{details.open=!open;closing=false;details.style.overflow=''};
  anim.onfinish=done;anim.oncancel=done;
 });
});
