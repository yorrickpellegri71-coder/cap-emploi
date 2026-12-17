import { describe, expect, it } from 'vitest';
import { homePath, profileReady } from './profileReady';

describe('profil prêt', () => {
  it('vide : on commence par le profil', () => {
    expect(profileReady({ cv_text: '  ', profile_data: {} })).toBe(false);
    expect(homePath({ cv_text: '', profile_data: { experiences: [] } })).toBe('/profil');
  });
  it('CV importé ou expérience saisie : on ouvre les offres', () => {
    expect(homePath({ cv_text: 'CV', profile_data: {} })).toBe('/offres');
    expect(homePath({ cv_text: '', profile_data: { experiences: [{ title: 'Chef', company: '', location: '', start: '', end: '', achievements: [] }] } })).toBe('/offres');
  });
});
