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
