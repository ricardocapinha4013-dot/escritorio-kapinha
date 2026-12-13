/** Message lookup bound to the merged i18n dictionaries (kept separate so format.ts stays pure). */
import { messages } from '../i18n/index.ts';
import type { Lookup } from './format.ts';

export const lookupMessage: Lookup = (key, params) => {
  const raw = messages['pt-BR']?.[key] ?? messages.en[key] ?? key;
  if (!params) return raw;
  return raw.replace(/\{(\w+)\}/g, (_, name: string) => (params[name] !== undefined ? String(params[name]) : `{${name}}`));
};
