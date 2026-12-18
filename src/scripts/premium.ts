/**
 * Movimiento de la web: scroll suave, coreografía y microinteracciones.
 *
 * Mejora progresiva: todo el contenido está en el HTML y se ve sin este script.
 * El script solo añade movimiento, y nada con prefers-reduced-motion (salvo el
 * fotograma fijo del fondo). En táctil, el scroll es el nativo.
 */
import { iniciarFondo } from './fondo';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);

const raiz = document.documentElement;
const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;
const punteroFino = matchMedia('(hover: hover) and (pointer: fine)').matches;

// ---- 1. Scroll suave (escritorio con ratón) ----
if (!reducir && punteroFino) {
  const lenis = new Lenis({ lerp: 0.09, anchors: { offset: -84 } });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

// ---- 2. Fondo vivo: luz y cuadrícula que respiran detrás de toda la página ----
const lienzo = document.querySelector<HTMLCanvasElement>('[data-fondo]');
const portada = document.querySelector<HTMLElement>('[data-portada]');
if (lienzo) {
  const fondo = iniciarFondo(lienzo, reducir);
  if (fondo) {
    const boton = document.querySelector<HTMLButtonElement>('[data-pausa-fondo]');
    if (boton && !reducir) {
      boton.hidden = false;
      boton.addEventListener('click', () => {
        const pausar = !fondo.pausada;
        if (pausar) fondo.pausar(); else fondo.reanudar();
        document.dispatchEvent(new CustomEvent('fondo-pausa', { detail: pausar }));
        boton.setAttribute('aria-pressed', String(pausar));
        const texto = boton.querySelector('[data-texto]');
        if (texto) texto.textContent = pausar ? boton.dataset.reanudar ?? '' : boton.dataset.pausar ?? '';
      });
    }
  }
}

// ---- 2b. Objetos 3D flotantes en la portada (solo escritorio con ratón; carga diferida) ----
if (portada && punteroFino && matchMedia('(min-width: 1200px)').matches) {
  const cargar = () => import('./objetos3d').then((m) => m.iniciarObjetos3D(portada, reducir)).catch(() => {});
  if (document.readyState === 'complete') setTimeout(cargar, 300);
  else addEventListener('load', () => setTimeout(cargar, 300), { once: true });
}

// ---- 3. Cabecera: transparente sobre la portada, sólida al bajar ----
const cabecera = document.querySelector('.cabecera');
if (cabecera) {
  ScrollTrigger.create({ start: 40, end: 'max', onToggle: (t) => cabecera.classList.toggle('cabecera--solida', t.isActive) });
}

/**
 * Palabras clave de los títulos (<em>): se «escriben» a mano. Primero una pasada de contorno
 * de izquierda a derecha, como el trazo de un bolígrafo, y justo detrás el relleno.
 * Al terminar se quita todo y queda texto normal (seleccionable, nítido, igual para el SEO).
 */
function escribir(ems: Iterable<Element>, tl: gsap.core.Timeline, inicio: number) {
  [...ems].forEach((m, i) => {
    m.classList.add('escribiendo');
    gsap.set(m, { '--trazo': 0, '--relleno': 0 });
    const t = inicio + i * 0.8;
    tl.to(m, { '--trazo': 118, duration: 1.05, ease: 'power1.inOut' }, t);
    tl.to(m, {
      '--relleno': 118, duration: 1.05, ease: 'power1.inOut',
      onComplete: () => { m.classList.remove('escribiendo'); gsap.set(m, { clearProps: '--trazo,--relleno' }); },
    }, t + 0.32);
  });
}

if (!reducir) {
  // ---- 4. Entrada de la portada: el titular sube por líneas desde una máscara ----
  const titulo = punteroFino ? document.querySelector<HTMLElement>('[data-titulo-portada]') : null;
  if (titulo) {
    SplitText.create(titulo, {
      type: 'lines',
      mask: 'lines',
      linesClass: 'linea',
      autoSplit: true,
      onSplit(self) {
        gsap.set(titulo, { visibility: 'visible' });
        const tl = gsap.timeline({ delay: 0.1 });
        tl.from(self.lines, { yPercent: 115, duration: 1.25, ease: 'expo.out', stagger: 0.11 }, 0);
        escribir(titulo.querySelectorAll('em'), tl, 0.7);
        return tl;
      },
    });
  }
  if (punteroFino) gsap.fromTo('[data-sube]', { y: 28, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.1, ease: 'power3.out', stagger: 0.09, delay: 0.55 });
  raiz.classList.add('mov-listo');

  // Al bajar, el contenido de la portada se aleja con calma cuando ya se ha leído.
  if (portada) {
    gsap.to('[data-portada-contenido]', {
      yPercent: -8, autoAlpha: 0.1, ease: 'none',
      scrollTrigger: { trigger: portada, start: () => `top+=${Math.round(portada.offsetHeight * 0.5)} top`, end: 'bottom top', scrub: true, invalidateOnRefresh: true },
    });
  }

  // ---- 5. Textos que se encienden palabra a palabra con el scroll ----
  document.querySelectorAll<HTMLElement>('[data-enciende]').forEach((el) => {
    SplitText.create(el, {
      type: 'words',
      wordsClass: 'palabra',
      autoSplit: true,
      onSplit(self) {
        return gsap.fromTo(self.words, { opacity: 0.16 }, {
          opacity: 1, ease: 'none', stagger: 0.1,
          scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 48%', scrub: true },
        });
      },
    });
  });

  // ---- 6. Revelados con máscara para piezas grandes (no todo: solo lo marcado) ----
  document.querySelectorAll<HTMLElement>('[data-desvela]').forEach((el) => {
    gsap.fromTo(el, { clipPath: 'inset(12% 8% 12% 8%)', scale: 1.04 }, {
      clipPath: 'inset(0% 0% 0% 0%)', scale: 1, ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 88%', end: 'top 38%', scrub: 0.6 },
    });
  });

  const mm = gsap.matchMedia();

  // ---- 7. Casos reales: pantallas que se recorren, pasos que se iluminan y la página que toma el color de cada cliente ----
  const BASE = { '--c-fondo': 'rgb(255 255 255)', '--c-texto': 'rgb(15 17 21)', '--c-texto-2': 'rgb(43 48 60)', '--c-acento': 'rgb(43 74 158)', '--c-linea': 'rgb(111 120 140)' };
  const claves = Object.keys(BASE);
  document.querySelectorAll<HTMLElement>('[data-caso]').forEach((caso) => {
    const pantallas = [...caso.querySelectorAll<HTMLElement>('[data-pantalla]')];
    const recorrido = (p: HTMLElement) => {
      const img = p.querySelector('img');
      return img ? -(img.offsetHeight - p.clientHeight) : 0;
    };
    mm.add('(min-width: 1000px)', () => {
      const estilo = getComputedStyle(caso);
      const tema = Object.fromEntries(claves.map((k) => [k, estilo.getPropertyValue(k).trim()]));
      const pasos = [...caso.querySelectorAll<HTMLElement>('[data-paso]')];
      gsap.fromTo(caso, BASE, { ...tema, ease: 'none', immediateRender: true, scrollTrigger: { trigger: caso, start: 'top 90%', end: 'top 10%', scrub: true } });
      const tl = gsap.timeline({
        scrollTrigger: { trigger: caso, start: 'top top', end: '+=230%', pin: true, scrub: 0.8, invalidateOnRefresh: true },
      });
      pantallas.forEach((p) => tl.to(p.querySelector('img'), { y: () => recorrido(p), ease: 'none', duration: 1 }, 0));
      tl.fromTo(caso.querySelector('[data-caso-progreso]'), { scaleY: 0 }, { scaleY: 1, ease: 'none', duration: 1 }, 0);
      const tramo = 1 / pasos.length;
      pasos.forEach((paso, i) => {
        tl.fromTo(paso, { opacity: 0.26 }, { opacity: 1, duration: 0.08, ease: 'none' }, i * tramo);
        if (i < pasos.length - 1) tl.to(paso, { opacity: 0.26, duration: 0.08, ease: 'none' }, (i + 1) * tramo - 0.02);
      });
      tl.fromTo(caso, tema, { ...BASE, ease: 'none', duration: 0.12, immediateRender: false }, 1.0);
    });
    mm.add('(max-width: 999px)', () => {
      pantallas.forEach((p) => gsap.to(p.querySelector('img'), {
        y: () => recorrido(p), ease: 'none',
        scrollTrigger: { trigger: p, start: 'top 85%', end: 'bottom 15%', scrub: true, invalidateOnRefresh: true },
      }));
    });
  });

  // ---- 7b. Dispositivos en 3D: se inclinan con el cursor y el teléfono flota delante del portátil ----
  if (punteroFino) {
    mm.add('(min-width: 1000px)', () => {
      const limpiar: Array<() => void> = [];
      document.querySelectorAll<HTMLElement>('[data-caso]').forEach((caso) => {
        const disp = caso.querySelector<HTMLElement>('.dispositivos');
        if (!disp) return;
        gsap.set(disp, { '--rx': '3deg', '--ry': '-7deg' });
        const mover = (e: PointerEvent) => {
          const r = caso.getBoundingClientRect();
          const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
          const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
          gsap.to(disp, { '--ry': `${-7 + nx * 9}deg`, '--rx': `${3 - ny * 7}deg`, duration: 0.9, ease: 'power3.out', overwrite: 'auto' });
        };
        caso.addEventListener('pointermove', mover);
        limpiar.push(() => caso.removeEventListener('pointermove', mover));
      });
      return () => limpiar.forEach((f) => f());
    });
  }

  // ---- 8. Galería horizontal de sectores (en móvil: deslizamiento nativo) ----
  mm.add('(min-width: 1000px)', () => {
    const galeria = document.querySelector<HTMLElement>('[data-galeria]');
    const pista = galeria?.querySelector<HTMLElement>('[data-pista]');
    if (!galeria || !pista) return;
    galeria.classList.add('galeria--anclada');
    const distancia = () => Math.max(0, pista.scrollWidth - raiz.clientWidth);
    gsap.to(pista, {
      x: () => -distancia(), ease: 'none',
      scrollTrigger: { trigger: galeria, start: 'top top', end: () => `+=${distancia()}`, pin: true, pinType: 'transform', scrub: 0.8, invalidateOnRefresh: true },
    });
    return () => galeria.classList.remove('galeria--anclada');
  });

  // ---- 9. Proceso: tarjetas que se apilan ----
  mm.add('(min-width: 760px)', () => {
    const tarjetas = gsap.utils.toArray<HTMLElement>('[data-apila]');
    const lista = tarjetas[0]?.parentElement;
    if (!lista) return;
    const tope = (el: HTMLElement) => parseFloat(getComputedStyle(el).top) || 0;
    const posicion = (k: number) => {
      const hueco = parseFloat(getComputedStyle(lista).rowGap) || 0;
      return tarjetas.slice(0, k).reduce((suma, el) => suma + el.offsetHeight + hueco, 0);
    };
    tarjetas.forEach((t, i) => {
      const siguiente = tarjetas[i + 1];
      if (!siguiente) return;
      gsap.fromTo(t, { scale: 1, filter: 'brightness(1)' }, {
        scale: 0.94, filter: 'brightness(0.55)', ease: 'none',
        scrollTrigger: {
          trigger: lista,
          start: () => `top ${tope(t) + t.offsetHeight - posicion(i + 1)}px`,
          end: () => `top ${tope(siguiente) - posicion(i + 1)}px`,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
    });
  });

  // ---- 10. Microinteracciones con ratón: botones magnéticos y burbuja «Ver» ----
  if (punteroFino) {
    document.querySelectorAll<HTMLElement>('[data-iman]').forEach((el) => {
      const x = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' });
      const y = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' });
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        x((e.clientX - (r.left + r.width / 2)) * 0.28);
        y((e.clientY - (r.top + r.height / 2)) * 0.38);
      });
      el.addEventListener('pointerleave', () => gsap.to(el, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.45)' }));
    });

    const objetivos = document.querySelectorAll<HTMLElement>('[data-cursor]');
    if (objetivos.length) {
      const burbuja = document.createElement('div');
      burbuja.className = 'burbuja';
      burbuja.setAttribute('aria-hidden', 'true');
      document.body.append(burbuja);
      gsap.set(burbuja, { scale: 0, autoAlpha: 0 });
      const bx = gsap.quickTo(burbuja, 'x', { duration: 0.5, ease: 'power3.out' });
      const by = gsap.quickTo(burbuja, 'y', { duration: 0.5, ease: 'power3.out' });
      window.addEventListener('pointermove', (e) => { bx(e.clientX); by(e.clientY); }, { passive: true });
      objetivos.forEach((el) => {
        el.addEventListener('pointerenter', () => {
          burbuja.textContent = el.dataset.cursor ?? '';
          gsap.to(burbuja, { scale: 1, autoAlpha: 1, duration: 0.4, ease: 'power3.out' });
        });
        el.addEventListener('pointerleave', () => gsap.to(burbuja, { scale: 0, autoAlpha: 0, duration: 0.3, ease: 'power2.in' }));
      });
    }
  }

  // ---- 11. Títulos de sección: cada línea sube desde una máscara, con un leve giro, al entrar en pantalla ----
  // Va al final para que los pines de arriba ya existan cuando se calculan los disparadores.
  document.querySelectorAll<HTMLElement>('h2.titulo-l, h3.titulo-m').forEach((el) => {
    if (el.hasAttribute('data-enciende')) return;
    let jugado = false;
    SplitText.create(el, {
      type: 'lines',
      mask: 'lines',
      linesClass: 'linea',
      autoSplit: true,
      onSplit(self) {
        if (jugado) return;
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 90%', once: true, onEnter: () => { jugado = true; } } });
        tl.from(self.lines, { yPercent: 112, rotate: 4, transformOrigin: '0% 100%', duration: 1.15, ease: 'expo.out', stagger: 0.1 }, 0);
        escribir(el.querySelectorAll('em'), tl, 0.55);
        return tl;
      },
    });
  });

  document.fonts.ready.then(() => ScrollTrigger.refresh());
}
