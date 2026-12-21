// Pages juridiques publiques : mentions légales, conditions générales (utilisation et vente), confidentialité (RGPD).
// Les textes sont dans les fichiers de traduction ; l'identité de l'éditeur dans src/lib/legal.ts.
import { Link } from 'react-router-dom';
import { Brand, LangSwitch } from '../components/ui';
import { useI18n } from '../i18n';
import { LEGAL } from '../lib/legal';
import { MAIL_PROVIDERS } from '../lib/mailAlerts';
import { FREE_DOCS, PRICE_EUR } from '../lib/plans';
import { useSession } from '../lib/session';

/** Liens vers les trois pages juridiques, en bas des pages publiques. */
export function LegalLinks() {
  const { t } = useI18n();
  return (
    <p className="xs muted legal-links">
      <Link to="/mentions-legales">{t('nav.legal')}</Link>
      <Link to="/conditions">{t('nav.terms')}</Link>
      <Link to="/confidentialite">{t('nav.privacy')}</Link>
    </p>
  );
}

function LegalPage({ ns, sections }: { ns: 'legal' | 'terms' | 'privacy'; sections: string[] }) {
  const { t, locale } = useI18n();
  const { session } = useSession();
  const pending = t('legal.pending');
  const money = (n: number) => new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' }).format(n);
  const vars: Record<string, string | number> = {
    editor: LEGAL.editor, company: LEGAL.company || pending, address: LEGAL.address, rcs: LEGAL.rcs || pending,
    vat: LEGAL.vat || pending, permit: LEGAL.permit || pending, email: LEGAL.email, host: LEGAL.host, database: LEGAL.database,
    mail: new Intl.ListFormat(locale, { type: 'disjunction' }).format(MAIL_PROVIDERS.map((p) => (p === 'gmail' ? 'Gmail' : 'Outlook'))),
    free: FREE_DOCS, monthly: money(PRICE_EUR.monthly), pass: money(PRICE_EUR.pass),
    date: new Date(LEGAL.updated).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' }),
  };
  return (
    <div className="page page-narrow stack-lg">
      <div className="row-between"><Brand to={session ? '/' : '/connexion'} /><LangSwitch /></div>
      <h1 className="h1">{t(`${ns}.title`)}</h1>
      {ns !== 'legal' && <p className="lead">{t(`${ns}.intro`, vars)}</p>}
      {sections.map((k) => (
        <section key={k} className="stack">
          <h2 className="h2">{t(`${ns}.${k}.h`)}</h2>
          <p>{t(`${ns}.${k}.p`, vars)}</p>
          {k === 'contact' && <p><a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a></p>}
        </section>
      ))}
      <p className="xs muted">{t('legal.updated', vars)}</p>
      <LegalLinks />
    </div>
  );
}

export const LegalNotice = () => <LegalPage ns="legal" sections={['editor', 'company', 'host', 'content', 'ip', 'contact']} />;
export const Terms = () => <LegalPage ns="terms" sections={['service', 'account', 'plans', 'payment', 'withdrawal', 'ai', 'duties', 'liability', 'end', 'law', 'contact']} />;
export const Privacy = () => <LegalPage ns="privacy" sections={['who', 'data', 'basis', 'ai', 'mail', 'jobs', 'payment', 'where', 'retention', 'rights', 'cookies', 'contact']} />;
