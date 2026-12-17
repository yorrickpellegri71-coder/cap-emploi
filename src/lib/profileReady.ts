import type { Profile } from './types';

/** Profil exploitable par l'IA : un CV importé ou au moins une expérience saisie. */
export function profileReady(p: Pick<Profile, 'cv_text' | 'profile_data'>): boolean {
  return Boolean(p.cv_text?.trim()) || (p.profile_data?.experiences ?? []).some((x) => x.title?.trim() || x.company?.trim());
}

/** Page d'accueil : le profil tant qu'il est vide, sinon les offres. */
export function homePath(p: Pick<Profile, 'cv_text' | 'profile_data'>): string {
  return profileReady(p) ? '/offres' : '/profil';
}
