export interface PortSite {
  readonly city: string;
  readonly facility: string;
  readonly name: string;
}

const PORT_CITIES = [
  'Buenos Aires',
  'Rosario',
  'Bahía Blanca',
  'Quequén',
  'Mar del Plata',
  'Santa Fe',
  'Paraná',
  'Corrientes',
  'Formosa',
  'La Plata',
] as const;

const PORT_FACILITIES = [
  'Puerto',
  'Terminal Norte',
  'Terminal Sur',
  'Depósito Fiscal',
  'Centro Logístico',
] as const;

function portLabel(city: string, facility: string): string {
  return facility === 'Puerto' ? `Puerto de ${city}` : `${facility} · ${city}`;
}

/**
 * Catálogo determinista de puertos y terminales de ejemplo. Los nombres son
 * vocabulario portuario ilustrativo y no representan datos de clientes ni
 * información operativa real.
 */
export const PORT_SITE_CATALOG: readonly PortSite[] = PORT_FACILITIES.flatMap((facility) =>
  PORT_CITIES.map((city) => ({
    city,
    facility,
    name: portLabel(city, facility),
  })),
);

export function portSiteAt(index: number): PortSite {
  const size = PORT_SITE_CATALOG.length;
  const normalized = ((Math.trunc(index) % size) + size) % size;
  const site = PORT_SITE_CATALOG[normalized];

  if (!site) {
    throw new Error('El catálogo de puertos de ejemplo está vacío.');
  }

  return site;
}
