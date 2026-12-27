import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Helper interno de foundation para componer clases estáticas y resolver conflictos de Tailwind.
 * No forma parte de la API pública del entry point.
 */
export function vitralClassNames(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
