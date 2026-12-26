import { GOATCOUNTER } from '../config/analitica';

type GC = { count: (v: { path: string; title?: string; event?: boolean }) => void };

const eventoDe = (a: HTMLAnchorElement): string | null => {
  if (a.hasAttribute('data-summary')) return 'whatsapp-presupuesto';
  if (a.getAttribute('href') === '#presupuesto') return 'inicio-presupuesto';
  const href = a.getAttribute('href') ?? '';
  if (href.startsWith('https://wa.me/')) return 'whatsapp';
  if (href.startsWith('mailto:')) return 'email';
  if (href.startsWith('tel:')) return 'telefono';
  if (href.startsWith('/revision-web-gratis/') || href.includes('/revision-web-gratis/')) return 'revision-gratis';
  return null;
};

if (GOATCOUNTER) {
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.js';
  s.dataset.goatcounter = `https://${GOATCOUNTER}.goatcounter.com/count`;
  document.head.appendChild(s);

  document.addEventListener(
    'click',
    (e) => {
      const a = (e.target as Element | null)?.closest?.('a');
      if (!a) return;
      const nombre = eventoDe(a as HTMLAnchorElement);
      if (!nombre) return;
      const gc = (window as unknown as { goatcounter?: GC }).goatcounter;
      gc?.count?.({ path: `clic-${nombre}`, title: `${nombre} · ${location.pathname}`, event: true });
    },
    { capture: true },
  );
}
