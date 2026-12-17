import { describe, expect, it } from 'vitest';
import { periodKey, periodSummary } from './periods';

describe('bilan par période', () => {
  it('semaine ISO et mois', () => {
    expect(periodKey('2026-12-17', 'week')).toBe('2026-W51');
    expect(periodKey('2026-12-17', 'month')).toBe('2026-12');
  });
  it('compte les envois et les réponses, période récente en premier', () => {
    const apps = [{ applied_on: '2026-11-30' }, { applied_on: '2026-12-01' }, { applied_on: '2026-12-15' }];
    const resps = [{ received_on: '2026-12-16', type: 'interview' as const }, { received_on: '2026-12-02', type: 'rejection' as const }];
    expect(periodSummary(apps, resps, 'month')).toEqual([
      { key: '2026-12', sent: 2, responses: 2, interviews: 1, offers: 0, rejections: 1 },
      { key: '2026-11', sent: 1, responses: 0, interviews: 0, offers: 0, rejections: 0 },
    ]);
    expect(periodSummary(apps, resps, 'week').map((r) => [r.key, r.sent])).toEqual([['2026-W51', 1], ['2026-W49', 2]]);
  });
});
