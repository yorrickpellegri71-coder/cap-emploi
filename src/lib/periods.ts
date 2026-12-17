// Bilan des candidatures par semaine ou par mois (couvert par periods.test.ts).
import { isoWeek } from './dates';
import type { Application, ResponseRow } from './types';

export type Period = 'week' | 'month';

export interface PeriodRow { key: string; sent: number; responses: number; interviews: number; offers: number; rejections: number }

/** Clé de période d'une date AAAA-MM-JJ : 2026-W51 pour une semaine, 2026-12 pour un mois. */
export function periodKey(day: string, period: Period): string {
  if (period === 'month') return day.slice(0, 7);
  const [y, m, d] = day.slice(0, 10).split('-').map(Number);
  return isoWeek(new Date(y, m - 1, d));
}

/** Candidatures envoyées et réponses reçues, regroupées par période, de la plus récente à la plus ancienne. */
export function periodSummary(apps: Pick<Application, 'applied_on'>[], resps: Pick<ResponseRow, 'received_on' | 'type'>[], period: Period): PeriodRow[] {
  const rows = new Map<string, PeriodRow>();
  const row = (day: string) => {
    const key = periodKey(day, period);
    let r = rows.get(key);
    if (!r) rows.set(key, (r = { key, sent: 0, responses: 0, interviews: 0, offers: 0, rejections: 0 }));
    return r;
  };
  for (const a of apps) if (a.applied_on) row(a.applied_on).sent++;
  for (const x of resps) {
    if (!x.received_on) continue;
    const r = row(x.received_on);
    r.responses++;
    if (x.type === 'interview') r.interviews++;
    else if (x.type === 'offer') r.offers++;
    else if (x.type === 'rejection') r.rejections++;
  }
  return [...rows.values()].sort((a, b) => b.key.localeCompare(a.key));
}
