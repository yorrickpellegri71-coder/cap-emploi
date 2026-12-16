// Fonctions activées côté serveur : l'interface suit la réponse de l'action « status ».
import { describe, expect, it } from 'vitest';
import { aiEnabled, features, refreshFeatures } from './ai';

describe('fonctions disponibles', () => {
  it('sont éteintes par défaut', () => {
    expect(features()).toMatchObject({ jobs: false });
  });
  it('suivent la réponse du serveur', async () => {
    await refreshFeatures(async () => ({ ai: true, jobs: true, billing: false }));
    expect(aiEnabled()).toBe(true);
    expect(features()).toEqual({ ai: true, jobs: true, billing: false });
  });
  it('gardent le dernier état connu si le serveur ne répond pas', async () => {
    await refreshFeatures(async () => { throw new Error('404'); });
    expect(features().jobs).toBe(true);
    await refreshFeatures(async () => ({}));
    expect(features()).toEqual({ ai: false, jobs: false, billing: null });
  });
});
