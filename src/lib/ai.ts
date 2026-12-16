// Fonctions activables sans toucher au code : il suffit de poser le secret correspondant sur le serveur.
//   ai      : CAP_ANTHROPIC_API_KEY (payante à l'usage) ;
//   jobs    : CAP_JOOBLE_API_KEY (gratuite, sur demande à Jooble) : collecte quotidienne des offres, sans IA ;
//   billing : CAP_STRIPE_SECRET_KEY + CAP_STRIPE_WEBHOOK_SECRET : paiement des formules Premium.
// Le navigateur demande à la fonction serveur ce qui est disponible (action « status »), garde la réponse
// en mémoire locale pour la visite suivante et met l'interface à jour dès qu'elle arrive.
// VITE_AI_ENABLED=true force l'IA (ancien réglage, toujours respecté).
import { useSyncExternalStore } from 'react';

export interface Features { ai: boolean; jobs: boolean; billing: boolean | null }

const STORE_KEY = 'cap.features';
const forced = () => import.meta.env.VITE_AI_ENABLED === 'true';

function initial(): Features {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) ?? 'null') as Partial<Features> | null;
    if (saved) return { ai: !!saved.ai, jobs: !!saved.jobs, billing: typeof saved.billing === 'boolean' ? saved.billing : null };
  } catch { /* stockage indisponible */ }
  return { ai: false, jobs: false, billing: null };
}

let current: Features = initial();
const listeners = new Set<() => void>();

export function setFeatures(next: Features) {
  if (next.ai === current.ai && next.jobs === current.jobs && next.billing === current.billing) return;
  current = next;
  try { localStorage.setItem(STORE_KEY, JSON.stringify(next)); } catch { /* idem */ }
  listeners.forEach((l) => l());
}

export const features = (): Features => ({ ...current, ai: current.ai || forced() });
export const aiEnabled = () => current.ai || forced();

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const snapshot = () => `${aiEnabled()}|${current.jobs}|${current.billing}`;
/** Re-rend le composant quand les fonctions disponibles changent. */
export function useFeatures(): Features {
  useSyncExternalStore(subscribe, snapshot, snapshot);
  return features();
}

/** Interroge le serveur une fois par visite. Une fonction serveur absente laisse tout éteint (sauf la valeur forcée). */
export async function refreshFeatures(fetchStatus: () => Promise<Partial<Features>>): Promise<void> {
  try {
    const s = await fetchStatus();
    setFeatures({ ai: s.ai === true, jobs: s.jobs === true, billing: typeof s.billing === 'boolean' ? s.billing : null });
  } catch {
    // Fonction non déployée ou réseau coupé : on garde le dernier état connu.
  }
}
