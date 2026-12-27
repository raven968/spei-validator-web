import type { APIRoute } from 'astro';
import { apiFetch, ApiError } from '../../../lib/api';

/** Reenvía el correo de verificación. El resultado va como código, no como texto, en la URL. */
export const POST: APIRoute = async ({ locals, redirect }) => {
  if (!locals.sessionToken) {
    return redirect('/login?return_to=%2Fverificar-correo');
  }

  try {
    await apiFetch('/auth/email/resend', { method: 'POST', token: locals.sessionToken });
    return redirect('/verificar-correo?estado=enviado');
  } catch (e) {
    const limited = e instanceof ApiError && e.status === 429;
    return redirect(`/verificar-correo?estado=${limited ? 'limite' : 'error'}`);
  }
};
