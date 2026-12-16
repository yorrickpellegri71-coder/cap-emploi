// Chaque section affichée par les pages juridiques existe dans les cinq langues (le test i18n vérifie l'égalité des clés).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import fr from '../i18n/fr.json';

type Dict = { [k: string]: string | Dict };
describe('pages juridiques', () => {
  it('ont un titre et un texte pour chaque section', () => {
    const src = readFileSync(new URL('./Legal.tsx', import.meta.url), 'utf8');
    const pages = [...src.matchAll(/ns="(\w+)" sections=\{\[([^\]]+)\]\}/g)];
    expect(pages.length).toBe(3);
    for (const [, ns, list] of pages) {
      for (const k of list.match(/'(\w+)'/g)!.map((x) => x.slice(1, -1))) {
        const sec = (fr as unknown as Dict)[ns] as Dict;
        expect(typeof (sec[k] as Dict)?.h, `${ns}.${k}.h`).toBe('string');
        expect(typeof (sec[k] as Dict)?.p, `${ns}.${k}.p`).toBe('string');
      }
    }
  });
});
