// Tarifas públicas de mantenimiento para presupuestos nuevos, sin IVA.
export const MANTENIMIENTO = {
  basico: { precio: 19, minutos: 0 },
  profesional: { precio: 39, minutos: 30 },
  premium: { precio: 69, minutos: 90 },
} as const;
