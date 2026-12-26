import { validateContactField, type ContactField } from './contact-validation.ts';
import { budgetCurrency, budgetRanges } from '../data/contact.ts';

export function contactConfig(id?: string, enabled?: string) {
  if (enabled !== 'true' || !id || !/^[a-z0-9]{8}$/.test(id)) return null;
  return { id };
}

export const feedback = {
  unavailable: 'Online enquiries are unavailable. Please email me directly.',
  invalid: 'Please check the highlighted fields.',
  limited: 'The enquiry limit has been reached. Please email me directly or try later.',
  network: 'Submission could not be confirmed. Please check your connection before retrying.',
  timeout: 'The request timed out. It may have been received. Please email me if you’re unsure.',
  service: 'The form service could not confirm your enquiry. Please retry later or email me directly.',
} as const;
type Result = keyof typeof feedback | 'busy' | 'accepted';
export function createDelivery(config: ReturnType<typeof contactConfig>, request = fetch, timeout = 15000) {
  let pending = false;
  return async (data: FormData, onAccepted: () => void): Promise<Result> => {
    if (pending) return 'busy';
    if (!config) return 'unavailable';
    if (data.get('_gotcha')) return 'service';
    const fields: ContactField[] = ['fullName', 'email', 'projectType', 'budget', 'description'];
    const value = (key: ContactField) => String(data.get(key) ?? '');
    if (fields.some(key => validateContactField(key, value(key)))) return 'invalid';

    const body = new FormData();
    body.set('name', value('fullName').trim());
    body.set('email', value('email').trim());
    body.set('projectType', value('projectType'));
    body.set('budget', value('budget') || budgetRanges[0]);
    body.set('currency', budgetCurrency);
    body.set('message', value('description').trim());
    body.set('_gotcha', '');

    pending = true;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const response = await request('https://formspree.io/f/' + config.id, {
        method: 'POST', body, signal: controller.signal, credentials: 'omit',
        redirect: 'error', referrerPolicy: 'strict-origin-when-cross-origin',
        headers: { Accept: 'application/json' },
      });
      if (response.status === 429) return 'limited';
      const result = await response.json().catch(() => null);
      if (controller.signal.aborted) return 'timeout';
      const accepted = result?.ok === true ||
        (result?.ok === undefined && typeof result?.next === 'string' && result.next.trim().length > 0);
      if (!response.ok || result?.error || (result?.errors != null && (!Array.isArray(result.errors) || result.errors.length > 0)) || !accepted) {
        // Classify errors locally. Never render a provider response as markup or text.
        const reason = JSON.stringify(result);
        if (/quota|rate.limit|submission.limit|monthly.limit/i.test(reason)) return 'limited';
        return 'service';
      }
    } catch {
      return controller.signal.aborted ? 'timeout' : 'network';
    } finally {
      clearTimeout(timer);
      pending = false;
    }
    onAccepted();
    return 'accepted';
  };
}
