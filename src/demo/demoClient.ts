// Démo autonome : imite le sous-ensemble du client Supabase utilisé par l'application.
// Données fictives propres à chaque navigateur (localStorage), aucun appel réseau. Deux départs : profil vide (parcours d'un nouvel utilisateur) ou exemple rempli.
import modeles from '../../scripts/modeles.json';
import keywords from '../lib/tradeKeywords.json';

type Row = Record<string, any>;
type Db = Record<string, Row[]>;

const KEY = 'cap-emploi-demo-db-v3';
const MODE_KEY = 'cap-emploi-demo-mode';
const SESSION_KEY = 'cap-emploi-demo-session';
const UID = '00000000-0000-4000-8000-000000000001';
let memory: Record<string, string> = {};
const store = {
  get(k: string) { try { return localStorage.getItem(k); } catch { return memory[k] ?? null; } },
  set(k: string, v: string) { try { localStorage.setItem(k, v); } catch { memory[k] = v; } },
  del(k: string) { try { localStorage.removeItem(k); } catch { delete memory[k]; } },
};

const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Math.random().toString(36).slice(2));
const day = (n: number) => { const x = new Date(); x.setDate(x.getDate() - n); return x.toISOString().slice(0, 10); };
const ts = (n: number) => { const x = new Date(); x.setDate(x.getDate() - n); return x.toISOString(); };
function isoWeek(d = new Date()) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const n = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - n);
  const y = t.getUTCFullYear();
  const w = Math.ceil(((t.getTime() - Date.UTC(y, 0, 1)) / 86400000 + 1) / 7);
  return `${y}-W${String(w).padStart(2, '0')}`;
}

// Jeu de données fictif : personnes, entreprises et offres inventées pour la démo.
function seed(mode: 'empty' | 'example'): Db {
  const now = new Date().toISOString();
  const T = (company: string, sector: string, priority: string, channel: string, stage: string, ago: number | null, contact = ''): Row => ({
    id: uuid(), user_id: UID, company, sector, priority, contact_name: contact, contact_role: contact ? 'Responsable RH' : '', channel, stage,
    last_contact_on: ago == null ? null : day(ago), job_url: '', notes: '', brief: {}, created_at: ts(40), updated_at: ago == null ? ts(30) : ts(ago),
  });
  const offerRow = (title: string, company: string, location: string, source: string, ago: number, text: string, analysis: Row | null): Row => ({
    id: uuid(), user_id: UID, origin: 'collected', source, title, company, location, link: '', offer_text: text,
    received_at: ts(ago), seen_at: analysis ? ts(ago) : null, status: analysis ? 'analyzed' : 'new', analysis: analysis ?? {}, checks: {},
    target_id: null, document_id: null, application_id: null, dedupe_key: uuid(), created_at: ts(ago), updated_at: ts(ago),
  });
  const opp = (title: string, company: string, location: string, sector: string, source: string, snippet: string, score: number, reason: string, ago: number): Row => ({
    id: uuid(), user_id: UID, kind: 'job', title, company, location, sector, source, link: '', snippet, score, reason, status: 'new',
    target_id: null, document_id: null, found_at: ts(ago), updated_at: ts(ago),
  });
  const ex = mode === 'example';
  const an = (job_title: string, company: string, location: string, contract: string, languages: string[], strengths: string[], gaps: string[], score: number, recommendation: string, reason: string): Row | null =>
    ex ? { job_title, company, location, contract, languages, strengths, gaps, score, recommendation, recommendation_reason: reason, analyzed_at: now } : null;
  const received_offers = [
    offerRow('Réceptionniste de jour (H/F)', 'Hôtel Belvédère Kirchberg', 'Luxembourg-Kirchberg', 'Exemple', 0,
      'Hôtel 4★ de 120 chambres. Accueil des clients, arrivées et départs, réservations, caisse.\nFrançais et anglais exigés, allemand ou luxembourgeois apprécié. CDI, 40 h.',
      an('Réceptionniste de jour', 'Hôtel Belvédère Kirchberg', 'Luxembourg-Kirchberg', 'CDI', ['FR', 'EN'], ['Trois ans de réception en hôtel 4★', 'Logiciel de réservation déjà utilisé'], ['Allemand à renforcer'], 82, 'apply', 'Ton profil correspond presque entièrement.')),
    offerRow('Chargée d’accueil – clinique (H/F)', 'Clinique du Parc', 'Esch-sur-Alzette', 'Exemple', 1,
      'Accueil physique et téléphonique des patients, prise de rendez-vous, dossiers administratifs.\nFrançais et luxembourgeois souhaités. CDD 12 mois.',
      an('Chargée d’accueil', 'Clinique du Parc', 'Esch-sur-Alzette', 'CDD', ['FR', 'LB'], ['Accueil et rendez-vous', 'Calme et sens du service'], ['Luxembourgeois souhaité'], 68, 'apply_with_care', 'Bon accueil, mais la langue luxembourgeoise est un plus attendu.')),
    offerRow('Customer Service Assistant (m/f)', 'Banque Alzette', 'Luxembourg-Gare', 'Exemple', 2,
      'Customer service team: phone and e-mail requests, appointments, client files.\nEnglish and French required. Permanent contract.',
      an('Customer Service Assistant', 'Banque Alzette', 'Luxembourg-Gare', 'CDI', ['EN', 'FR'], ['Relation client', 'Anglais courant'], ['Pas d’expérience en banque'], 61, 'apply_with_care', 'Possible, à condition de mettre en avant la relation client.')),
    offerRow('Assistant(e) événementiel', 'Moselle Events', 'Remich', 'Exemple', 3,
      'Organisation de mariages et séminaires : devis, planning, accueil le jour J. Week-ends fréquents. CDI.',
      an('Assistant événementiel', 'Moselle Events', 'Remich', 'CDI', ['FR'], ['Banquets et mariages à l’hôtel'], ['Week-ends à accepter'], 74, 'apply', 'Ton expérience de banquets compte beaucoup ici.')),
  ];
  const opportunities = [
    opp('Gouvernante d’étage adjointe', 'Résidence Les Tilleuls', 'Mersch', 'Résidence seniors', 'Exemple', 'Encadrement d’une équipe de 6 personnes, contrôle des chambres.', 66, 'Métier voisin de l’hôtellerie, avec une première expérience d’encadrement.', 1),
    opp('Night Auditor', 'Hôtel Pétrusse Garden', 'Luxembourg-Ville', 'Hôtellerie', 'Exemple', 'Réception de nuit et clôture de caisse, 4 nuits par semaine.', 71, 'Réception et caisse : tu les connais déjà.', 2),
    opp('Agent d’accueil bilingue', 'Centre de congrès Kirchberg', 'Luxembourg-Kirchberg', 'Événementiel', 'Exemple', 'Accueil des visiteurs et des congressistes, badges, orientation.', 63, 'Accueil d’un public international.', 4),
  ];
  const profile: Row = {
    id: UID, display_name: '', ui_lang: 'fr', doc_lang: 'fr', trade: 'general', target_trades: [], senior_mode: false,
    goals: { contacts: 10, applications: 5, followups: 5, posts: 2, training: 3, network: 2 }, followup_days: 7,
    cv_text: '', profile_data: {}, onboarded: false, consent_at: now, plan: 'free', premium_until: null, pass_until: null, stripe_customer_id: null, subscription_status: null,
    opp_auto_prepare: false, opp_min_score: 60, opp_daily_email: false, created_at: now,
  };
  if (!ex) return { profiles: [profile], targets: [], weeks: [], applications: [], responses: [], received_offers, opportunities, documents: [], digests: [], ai_usage: [] };

  Object.assign(profile, {
    display_name: 'Camille', trade: 'hospitality', target_trades: ['hospitality', 'customer', 'events'], onboarded: true,
    cv_text: 'Camille Laurent – Réceptionniste en hôtellerie depuis 5 ans, Luxembourg. Personne fictive de la démo.',
    profile_data: {
      full_name: 'Camille Laurent', headline: 'Réceptionniste en hôtellerie, accueil et relation client', location: 'Luxembourg',
      summary: 'Cinq ans d’accueil en hôtel 4★ et en résidence : arrivées et départs, réservations, caisse et banquets. À l’aise en français et en anglais, j’apprends l’allemand.',
      experiences: [
        { title: 'Réceptionniste', company: 'Hôtel des Trois Ponts (fictif)', location: 'Luxembourg', start: '2022', end: '2026', achievements: ['120 chambres, 60 arrivées par jour', 'Note clients passée de 8,4 à 9,1'] },
        { title: 'Hôtesse d’accueil et banquets', company: 'Domaine de la Sûre (fictif)', location: 'Echternach', start: '2020', end: '2022', achievements: ['Mariages jusqu’à 180 invités'] },
      ],
      education: [{ degree: 'BTS Tourisme', school: 'Lycée hôtelier (fictif)', year: '2020' }],
      skills: ['Accueil', 'Réservations', 'Caisse', 'Gestion des réclamations', 'Banquets'],
      languages: [{ language: 'Français', level: 'langue maternelle' }, { language: 'Anglais', level: 'courant' }, { language: 'Allemand', level: 'débutant' }],
      certifications: [],
    },
  });
  const targets = [
    T('Hôtel Belvédère Kirchberg', 'Hôtellerie 4★', 'A', 'jobboard', 'contacted', 2, 'Sophie Weber'),
    T('Moselle Events', 'Événementiel', 'A', 'email', 'interview', 5, 'Marc Hoffmann'),
    T('Clinique du Parc', 'Santé', 'B', 'jobboard', 'contacted', 9),
    T('Banque Alzette', 'Banque – service client', 'B', 'linkedin', 'todo', null),
    T('Hôtel Pétrusse Garden', 'Hôtellerie', 'A', 'linkedin', 'contacted', 16),
    T('Résidence Les Tilleuls', 'Résidence seniors', 'C', 'phone', 'todo', null),
  ];
  const tid = (name: string) => targets.find((t) => t.company === name)?.id ?? null;
  const A = (company: string, job_title: string, ago: number, source: string, status: string, follow: number | null): Row => ({
    id: uuid(), user_id: UID, target_id: tid(company), document_id: null, opportunity_id: null, applied_on: day(ago), company, job_title, source, lang: 'fr',
    documents: ['letter', 'cv'], status, followup_on: follow == null ? null : day(-follow), notes: '', created_at: ts(ago), updated_at: ts(ago),
  });
  const applications = [
    A('Hôtel Belvédère Kirchberg', 'Réceptionniste de jour', 2, 'Exemple', 'sent', 5),
    A('Moselle Events', 'Assistante événementiel', 8, 'Candidature spontanée', 'interview', null),
    A('Clinique du Parc', 'Chargée d’accueil', 9, 'Exemple', 'followed_up', 2),
    A('Hôtel Pétrusse Garden', 'Night Auditor', 16, 'LinkedIn', 'no_reply', null),
    A('Hôtel Royal Alzette (fictif)', 'Réceptionniste', 23, 'Site de l’entreprise', 'rejected', null),
    A('Golf de Kockelscheuer (fictif)', 'Hôte(sse) d’accueil', 30, 'Réseau', 'sent', null),
    A('Auberge du Müllerthal (fictif)', 'Réceptionniste polyvalente', 37, 'Exemple', 'rejected', null),
  ];
  const appId = (c: string) => applications.find((a) => a.company === c)!.id;
  const responses = [
    { id: uuid(), user_id: UID, application_id: appId('Moselle Events'), target_id: tid('Moselle Events'), received_on: day(5), company: 'Moselle Events', job_title: 'Assistante événementiel', type: 'interview', next_step: 'Entretien sur place', next_step_on: day(-3), notes: '', created_at: ts(5) },
    { id: uuid(), user_id: UID, application_id: appId('Hôtel Royal Alzette (fictif)'), target_id: null, received_on: day(19), company: 'Hôtel Royal Alzette (fictif)', job_title: 'Réceptionniste', type: 'rejection', next_step: '', next_step_on: null, notes: '', created_at: ts(19) },
    { id: uuid(), user_id: UID, application_id: appId('Auberge du Müllerthal (fictif)'), target_id: null, received_on: day(31), company: 'Auberge du Müllerthal (fictif)', job_title: 'Réceptionniste polyvalente', type: 'rejection', next_step: '', next_step_on: null, notes: '', created_at: ts(31) },
  ];
  const weeks = [0, 7, 14, 21, 28, 35].map((ago, i) => {
    const d = new Date(); d.setDate(d.getDate() - ago);
    return { user_id: UID, week: isoWeek(d), counters: { contacts: [3, 6, 4, 5, 2, 3][i], applications: [1, 2, 1, 1, 1, 1][i], followups: [1, 2, 0, 1, 0, 0][i], posts: [0, 1, 0, 1, 0, 0][i], training: [1, 0, 1, 0, 0, 1][i], network: [1, 1, 0, 0, 1, 0][i] } };
  });
  return { profiles: [profile], targets, weeks, applications, responses, received_offers, opportunities, documents: [], digests: [], ai_usage: [] };
}
let db: Db;
function load(): Db {
  const raw = store.get(KEY);
  if (raw) { try { return JSON.parse(raw); } catch { /* données abîmées : on repart du jeu de démo */ } }
  const s = seed(store.get(MODE_KEY) === 'example' ? 'example' : 'empty');
  store.set(KEY, JSON.stringify(s));
  return s;
}
db = load();
const save = () => store.set(KEY, JSON.stringify(db));

/** Repart de zéro (profil vide) ou charge l'exemple rempli. */
export function resetDemo(mode: 'empty' | 'example' = 'empty') {
  store.set(MODE_KEY, mode); store.del(KEY); store.del(SESSION_KEY);
  location.hash = '#/'; location.reload();
}
export const demoMode = () => (store.get(MODE_KEY) === 'example' ? 'example' : 'empty');
export const demoStore = store;

function modelesRows(): Row[] {
  const rows: Row[] = [];
  const src = modeles as { sectors: Record<string, Record<string, string[]>>; messages: Record<string, unknown> };
  for (const [trade, langs] of Object.entries(src.sectors)) for (const [lang, content] of Object.entries(langs)) rows.push({ trade, lang, kind: 'sectors', content });
  for (const [trade, langs] of Object.entries(keywords as Record<string, Record<string, string[]>>)) for (const [lang, content] of Object.entries(langs)) rows.push({ trade, lang, kind: 'keywords', content });
  for (const [lang, content] of Object.entries(src.messages)) rows.push({ trade: '*', lang, kind: 'messages', content });
  return rows;
}

const TOUCH = ['targets', 'opportunities', 'applications', 'received_offers'];
const DEFAULTS: Record<string, () => Row> = {
  targets: () => ({ sector: '', priority: 'B', contact_name: '', contact_role: '', channel: 'linkedin', stage: 'todo', last_contact_on: null, job_url: '', notes: '', brief: {} }),
  documents: () => ({ company: '', job_title: '', offer_text: '', cv: '', letter: '', email_subject: '', email_body: '', pitch: '', gaps: [], target_id: null }),
  applications: () => ({ document_id: null, opportunity_id: null, target_id: null, source: '', documents: [], status: 'sent', followup_on: null, notes: '' }),
  responses: () => ({ application_id: null, target_id: null, next_step: '', next_step_on: null, notes: '' }),
  received_offers: () => ({ source: '', location: '', link: '', offer_text: '', seen_at: null, status: 'new', analysis: {}, checks: {}, target_id: null, document_id: null, application_id: null }),
};

type Filter = (r: Row) => boolean;
class Query implements PromiseLike<any> {
  private filters: Filter[] = [];
  private op: 'select' | 'insert' | 'update' | 'delete' = 'select';
  private payload: any;
  private orders: [string, boolean][] = [];
  private max = Infinity;
  private one: '' | 'single' | 'maybe' = '';
  private head = false;
  private count = false;
  constructor(private table: string) {}
  select(_cols?: string, opts?: { count?: string; head?: boolean }) { if (opts?.head) this.head = true; if (opts?.count) this.count = true; return this; }
  insert(v: any) { this.op = 'insert'; this.payload = v; return this; }
  update(v: any) { this.op = 'update'; this.payload = v; return this; }
  delete() { this.op = 'delete'; return this; }
  eq(c: string, v: any) { this.filters.push((r) => r[c] === v); return this; }
  neq(c: string, v: any) { this.filters.push((r) => r[c] !== v); return this; }
  in(c: string, v: any[]) { this.filters.push((r) => v.includes(r[c])); return this; }
  is(c: string, v: any) { this.filters.push((r) => (r[c] ?? null) === v); return this; }
  order(c: string, o?: { ascending?: boolean }) { this.orders.push([c, o?.ascending !== false]); return this; }
  limit(n: number) { this.max = n; return this; }
  single() { this.one = 'single'; return this; }
  maybeSingle() { this.one = 'maybe'; return this; }
  private run(): { data: any; error: { message: string } | null; count?: number } {
    const all = this.table === 'modeles' ? modelesRows() : (db[this.table] ??= []);
    const match = (r: Row) => this.filters.every((f) => f(r));
    let rows: Row[];
    if (this.op === 'insert') {
      const list = (Array.isArray(this.payload) ? this.payload : [this.payload]).map((p: Row) => ({
        id: uuid(), user_id: UID, created_at: new Date().toISOString(), updated_at: new Date().toISOString(), ...(DEFAULTS[this.table]?.() ?? {}), ...p,
      }));
      all.push(...list);
      rows = list;
    } else if (this.op === 'update') {
      rows = all.filter(match);
      for (const r of rows) Object.assign(r, this.payload, TOUCH.includes(this.table) ? { updated_at: new Date().toISOString() } : {});
    } else if (this.op === 'delete') {
      rows = all.filter(match);
      db[this.table] = all.filter((r) => !match(r));
    } else {
      rows = all.filter(match);
    }
    if (this.op !== 'select') save();
    rows = rows.slice();
    for (const [c, asc] of this.orders.slice().reverse()) rows.sort((a, b) => (a[c] === b[c] ? 0 : (a[c] ?? '') < (b[c] ?? '') ? (asc ? -1 : 1) : asc ? 1 : -1));
    rows = rows.slice(0, this.max).map((r) => JSON.parse(JSON.stringify(r)));
    if (this.head) return { data: null, error: null, count: rows.length };
    if (this.one) {
      if (rows.length === 0 && this.one === 'single') return { data: null, error: { message: 'Ligne introuvable (démo).' } };
      return { data: rows[0] ?? null, error: null };
    }
    return { data: rows, error: null, count: this.count ? rows.length : undefined };
  }
  then<A, B>(ok?: (v: any) => A | PromiseLike<A>, ko?: (e: any) => B | PromiseLike<B>) {
    return Promise.resolve().then(() => this.run()).then(ok, ko);
  }
}

class Rpc implements PromiseLike<any> {
  private one = false;
  constructor(private fn: string, private args: any) {}
  single() { this.one = true; return this; }
  private run() {
    if (this.fn === 'ensure_profile') { const p = db.profiles[0]; return { data: this.one ? p : [p], error: null }; }
    if (this.fn === 'bump_counter') {
      const { p_week, p_key, p_delta } = this.args;
      let w = db.weeks.find((x) => x.week === p_week);
      if (!w) { w = { user_id: UID, week: p_week, counters: {} }; db.weeks.push(w); }
      w.counters = { ...w.counters, [p_key]: Math.max((w.counters[p_key] ?? 0) + p_delta, 0) };
      save();
      return { data: w.counters, error: null };
    }
    if (this.fn === 'delete_my_account') { resetDemo('empty'); return { data: null, error: null }; }
    return { data: null, error: null };
  }
  then<A, B>(ok?: (v: any) => A | PromiseLike<A>, ko?: (e: any) => B | PromiseLike<B>) {
    return Promise.resolve().then(() => JSON.parse(JSON.stringify(this.run()))).then(ok, ko);
  }
}

type Listener = (event: string, s: any) => void;
const listeners = new Set<Listener>();
const makeSession = (email: string) => ({ access_token: 'demo', refresh_token: 'demo', token_type: 'bearer', expires_in: 1e9, expires_at: 4e9, user: { id: UID, email, aud: 'authenticated', role: 'authenticated' } });
function currentSession() {
  const raw = store.get(SESSION_KEY);
  if (raw === 'out') return null;
  try { return raw ? JSON.parse(raw) : makeSession('demo@cap-emploi.lu'); } catch { return makeSession('demo@cap-emploi.lu'); }
}
function signIn(email: string) {
  const s = makeSession(email || 'demo@cap-emploi.lu');
  store.set(SESSION_KEY, JSON.stringify(s));
  listeners.forEach((l) => l('SIGNED_IN', s));
  return { data: { session: s, user: s.user }, error: null };
}

export const demoClient = {
  from: (t: string) => new Query(t),
  rpc: (fn: string, args?: any) => new Rpc(fn, args),
  functions: {
    invoke: async (_fn: string, opts?: { body?: { action?: string } }) => opts?.body?.action === 'status' ? { data: { ai: false, jobs: false, billing: false }, error: null } : ({ data: null, error: Object.assign(new Error('ai_disabled'), { context: new Response(JSON.stringify({ error: 'ai_disabled' })) }) }),
  },
  auth: {
    getSession: async () => ({ data: { session: currentSession() }, error: null }),
    onAuthStateChange: (fn: Listener) => { listeners.add(fn); return { data: { subscription: { unsubscribe: () => listeners.delete(fn) } } }; },
    signInWithPassword: async ({ email }: { email: string }) => signIn(email),
    signUp: async ({ email }: { email: string }) => signIn(email),
    signOut: async () => { store.set(SESSION_KEY, 'out'); listeners.forEach((l) => l('SIGNED_OUT', null)); return { error: null }; },
    resetPasswordForEmail: async () => ({ data: {}, error: null }),
    updateUser: async () => ({ data: {}, error: null }),
  },
};
