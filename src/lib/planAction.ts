import type { Plan, SubscriptionStatus } from './types';

/** Qué mostrar en la tarjeta de un plan. `link` lleva a Mi cuenta, donde se cancela o reanuda. */
export type PlanAction =
  | { kind: 'current' }
  | { kind: 'buy'; label: string }
  | { kind: 'link'; label: string; note: string }
  | { kind: 'unavailable'; note: string };

/**
 * Decide la acción de un plan según la suscripción del usuario.
 * Refleja las reglas de PlanCheckoutService en el API, que es quien realmente las aplica.
 */
export function planAction(plan: Plan, plans: Plan[], status: SubscriptionStatus | null): PlanAction {
  if (!status?.subscribed) {
    return { kind: 'buy', label: `Suscribirme a ${plan.name}` };
  }

  const current = plans.find((p) => p.slug === status.plan_slug);
  const until = status.ends_at ? ` hasta el ${formatDate(status.ends_at)}` : '';

  if (current?.slug === plan.slug) {
    return status.cancelled
      ? { kind: 'link', label: 'Reanudar en Mi cuenta', note: `Cancelado. Sigue activo${until}.` }
      : { kind: 'current' };
  }

  if (current && current.price > 0) {
    if (plan.price === 0) {
      return status.cancelled
        ? { kind: 'unavailable', note: `Podrás activarlo cuando termine tu plan ${current.name}.` }
        : {
            kind: 'link',
            label: 'Ir a Mi cuenta',
            note: `Para pasar a ${plan.name}, primero cancela tu plan ${current.name}. Lo conservas hasta el final del periodo.`,
          };
    }

    if (status.cancelled) {
      return {
        kind: 'link',
        label: 'Reanudar en Mi cuenta',
        note: `Reanuda tu plan ${current.name} para poder cambiar.`,
      };
    }
  }

  return { kind: 'buy', label: `Cambiar a ${plan.name}` };
}

/** Fecha ISO del API a formato de México, p. ej. "26 de enero de 2027". */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('es-MX', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'America/Mexico_City',
  });
}
