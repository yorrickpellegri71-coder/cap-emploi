// Bandeau de la démo : rappel des données fictives, guide de test, retours des testeurs, changement de jeu de données.
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useI18n } from '../i18n';
import { demoMode, demoStore, resetDemo } from './demoClient';

type L = 'fr' | 'en' | 'de' | 'pt';
const FEEDBACK_TO = (import.meta.env.VITE_DEMO_FEEDBACK_TO as string | undefined) || '';
const FB_KEY = 'cap-emploi-demo-feedback';

const TX: Record<L, Record<string, string | string[]>> = {
  fr: {
    bar: 'Démo : personnes et offres fictives, rien n’est envoyé. Vos données restent dans ce navigateur.',
    guide: 'Guide de test', feedback: 'Donner mon avis', example: 'Voir un exemple rempli', empty: 'Repartir de zéro', close: 'Fermer',
    guideTitle: 'Guide de test (15 minutes)',
    guideIntro: 'Faites ces étapes dans l’ordre, puis cliquez sur « Donner mon avis ». Notez ce qui vous bloque ou vous surprend : c’est le plus utile.',
    steps: [
      'Mon profil : donnez votre prénom et vos métiers, puis remplissez votre profil (une expérience suffit) ou importez votre CV en PDF.',
      'Offres pour moi : ouvrez une offre reçue, lisez-la et regardez les suggestions.',
      'Postuler : préparez un dossier pour une offre (lettre et e-mail modèles, l’IA est coupée dans la démo).',
      'Mes candidatures : enregistrez une candidature envoyée, puis une réponse (entretien ou refus).',
      'Ma semaine : cochez vos actions et regardez le bilan par semaine et par mois.',
      'Changez de langue (FR, EN, DE, LB, PT) et essayez sur votre téléphone.',
      'Facultatif : cliquez sur « Voir un exemple rempli » pour voir l’application après quelques semaines d’utilisation.',
    ],
    fbTitle: 'Votre avis', name: 'Prénom (facultatif)', overall: 'Note globale', easy: 'Facile à comprendre ?',
    liked: 'Ce qui vous a plu', blocked: 'Ce qui vous a bloqué ou gêné', missing: 'Ce qui manque', use: 'L’utiliseriez-vous pour chercher un emploi ?',
    yes: 'Oui', maybe: 'Peut-être', no: 'Non', device: 'Appareil utilisé', phone: 'Téléphone', computer: 'Ordinateur', tablet: 'Tablette',
    send: 'Envoyer par e-mail', copy: 'Copier mes réponses', copied: 'Copié. Collez-le dans un e-mail de réponse.',
    sendHint: 'Le bouton ouvre votre messagerie avec vos réponses. Si rien ne s’ouvre, copiez vos réponses et envoyez-les par e-mail',
    sendTo: 'à', replyHint: 'en répondant à l’e-mail qui vous a donné ce lien.', confirm: 'Remplacer les données de ce navigateur ?',
  },
  en: {
    bar: 'Demo: fictitious people and job offers, nothing is sent. Your data stays in this browser.',
    guide: 'Test guide', feedback: 'Give feedback', example: 'See a filled example', empty: 'Start from scratch', close: 'Close',
    guideTitle: 'Test guide (15 minutes)',
    guideIntro: 'Follow these steps in order, then click “Give feedback”. Write down what blocks or surprises you: that is the most useful part.',
    steps: [
      'My profile: enter your first name and trades, then fill in your profile (one job is enough) or import your CV as a PDF.',
      'Offers for me: open a received offer, read it and look at the suggestions.',
      'Apply: prepare an application for an offer (template letter and e-mail, AI is off in the demo).',
      'My applications: record a sent application, then a reply (interview or rejection).',
      'My week: tick your actions and look at the weekly and monthly review.',
      'Switch language (FR, EN, DE, LB, PT) and try it on your phone.',
      'Optional: click “See a filled example” to see the app after a few weeks of use.',
    ],
    fbTitle: 'Your feedback', name: 'First name (optional)', overall: 'Overall rating', easy: 'Easy to understand?',
    liked: 'What you liked', blocked: 'What blocked or bothered you', missing: 'What is missing', use: 'Would you use it to look for a job?',
    yes: 'Yes', maybe: 'Maybe', no: 'No', device: 'Device used', phone: 'Phone', computer: 'Computer', tablet: 'Tablet',
    send: 'Send by e-mail', copy: 'Copy my answers', copied: 'Copied. Paste it into a reply e-mail.',
    sendHint: 'The button opens your mail app with your answers. If nothing opens, copy your answers and e-mail them',
    sendTo: 'to', replyHint: 'by replying to the e-mail that gave you this link.', confirm: 'Replace the data in this browser?',
  },
  de: {
    bar: 'Demo: fiktive Personen und Stellenangebote, nichts wird versendet. Ihre Daten bleiben in diesem Browser.',
    guide: 'Testanleitung', feedback: 'Feedback geben', example: 'Ausgefülltes Beispiel', empty: 'Neu beginnen', close: 'Schließen',
    guideTitle: 'Testanleitung (15 Minuten)',
    guideIntro: 'Gehen Sie die Schritte der Reihe nach durch und klicken Sie dann auf „Feedback geben“. Notieren Sie, was Sie blockiert oder überrascht: das hilft am meisten.',
    steps: [
      'Mein Profil: Vornamen und Berufe angeben, dann das Profil ausfüllen (eine Stelle genügt) oder den Lebenslauf als PDF importieren.',
      'Angebote für mich: ein erhaltenes Angebot öffnen, lesen und die Vorschläge ansehen.',
      'Bewerben: eine Bewerbung für ein Angebot vorbereiten (Vorlagen für Brief und E-Mail, KI in der Demo ausgeschaltet).',
      'Meine Bewerbungen: eine gesendete Bewerbung erfassen, dann eine Antwort (Gespräch oder Absage).',
      'Meine Woche: Aktionen abhaken und die Wochen- und Monatsbilanz ansehen.',
      'Sprache wechseln (FR, EN, DE, LB, PT) und auf dem Handy ausprobieren.',
      'Optional: „Ausgefülltes Beispiel“ anklicken, um die App nach einigen Wochen Nutzung zu sehen.',
    ],
    fbTitle: 'Ihr Feedback', name: 'Vorname (optional)', overall: 'Gesamtnote', easy: 'Leicht verständlich?',
    liked: 'Was Ihnen gefallen hat', blocked: 'Was Sie blockiert oder gestört hat', missing: 'Was fehlt', use: 'Würden Sie es für die Jobsuche nutzen?',
    yes: 'Ja', maybe: 'Vielleicht', no: 'Nein', device: 'Verwendetes Gerät', phone: 'Handy', computer: 'Computer', tablet: 'Tablet',
    send: 'Per E-Mail senden', copy: 'Antworten kopieren', copied: 'Kopiert. Fügen Sie es in eine Antwort-E-Mail ein.',
    sendHint: 'Die Schaltfläche öffnet Ihr E-Mail-Programm mit Ihren Antworten. Falls sich nichts öffnet, kopieren Sie die Antworten und senden Sie sie',
    sendTo: 'an', replyHint: 'als Antwort auf die E-Mail mit diesem Link.', confirm: 'Daten in diesem Browser ersetzen?',
  },
  pt: {
    bar: 'Demo: pessoas e ofertas fictícias, nada é enviado. Os seus dados ficam neste navegador.',
    guide: 'Guia de teste', feedback: 'Dar a minha opinião', example: 'Ver um exemplo preenchido', empty: 'Recomeçar do zero', close: 'Fechar',
    guideTitle: 'Guia de teste (15 minutos)',
    guideIntro: 'Siga estes passos pela ordem e depois clique em «Dar a minha opinião». Anote o que o bloqueia ou surpreende: é o mais útil.',
    steps: [
      'O meu perfil: indique o nome e as profissões, depois preencha o perfil (uma experiência chega) ou importe o CV em PDF.',
      'Ofertas para mim: abra uma oferta recebida, leia-a e veja as sugestões.',
      'Candidatar: prepare uma candidatura para uma oferta (carta e e-mail modelo, a IA está desligada na demo).',
      'As minhas candidaturas: registe uma candidatura enviada e depois uma resposta (entrevista ou recusa).',
      'A minha semana: marque as suas ações e veja o balanço por semana e por mês.',
      'Mude de língua (FR, EN, DE, LB, PT) e experimente no telemóvel.',
      'Opcional: clique em «Ver um exemplo preenchido» para ver a aplicação após algumas semanas de uso.',
    ],
    fbTitle: 'A sua opinião', name: 'Nome (opcional)', overall: 'Nota global', easy: 'Fácil de compreender?',
    liked: 'O que gostou', blocked: 'O que o bloqueou ou incomodou', missing: 'O que falta', use: 'Usaria para procurar emprego?',
    yes: 'Sim', maybe: 'Talvez', no: 'Não', device: 'Aparelho usado', phone: 'Telemóvel', computer: 'Computador', tablet: 'Tablet',
    send: 'Enviar por e-mail', copy: 'Copiar as respostas', copied: 'Copiado. Cole-o num e-mail de resposta.',
    sendHint: 'O botão abre o seu e-mail com as respostas. Se nada abrir, copie as respostas e envie-as por e-mail',
    sendTo: 'para', replyHint: 'respondendo ao e-mail que lhe deu esta ligação.', confirm: 'Substituir os dados deste navegador?',
  },
};

interface Fb { name: string; overall: number; easy: number; liked: string; blocked: string; missing: string; use: string; device: string }
const EMPTY: Fb = { name: '', overall: 0, easy: 0, liked: '', blocked: '', missing: '', use: '', device: '' };

function loadFb(): Fb {
  try { return { ...EMPTY, ...JSON.parse(demoStore.get(FB_KEY) || '{}') }; } catch { return EMPTY; }
}

export function DemoBar() {
  const { lang } = useI18n();
  const l: L = lang === 'lb' ? 'de' : (lang as L);
  const tx = TX[l] ?? TX.fr;
  const s = (k: string) => tx[k] as string;
  const route = useLocation().pathname;
  const [open, setOpen] = useState<'' | 'guide' | 'fb'>(() => (demoStore.get('cap-emploi-demo-seen') ? '' : 'guide'));
  const [fb, setFb] = useState<Fb>(loadFb);
  const [copied, setCopied] = useState(false);
  const mode = demoMode();

  useEffect(() => { demoStore.set(FB_KEY, JSON.stringify(fb)); }, [fb]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const close = () => { demoStore.set('cap-emploi-demo-seen', '1'); setOpen(''); setCopied(false); };
  const set = <K extends keyof Fb>(k: K, v: Fb[K]) => setFb((f) => ({ ...f, [k]: v }));
  const swap = () => { if (window.confirm(s('confirm'))) resetDemo(mode === 'example' ? 'empty' : 'example'); };

  const text = [
    `Cap Emploi – ${s('fbTitle')}`,
    `${s('name')} : ${fb.name || '-'}`,
    `${s('overall')} : ${fb.overall || '-'}/5`,
    `${s('easy')} ${fb.easy || '-'}/5`,
    `${s('use')} ${fb.use ? s(fb.use) : '-'}`,
    `${s('device')} : ${fb.device ? s(fb.device) : '-'}`,
    '', `${s('liked')} :`, fb.liked || '-',
    '', `${s('blocked')} :`, fb.blocked || '-',
    '', `${s('missing')} :`, fb.missing || '-',
    '', `(${lang.toUpperCase()}, ${mode}, ${route}, ${navigator.userAgent})`,
  ].join('\n');
  const mailto = `mailto:${FEEDBACK_TO}?subject=${encodeURIComponent('Cap Emploi – ' + s('fbTitle'))}&body=${encodeURIComponent(text)}`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied(true); } catch { setCopied(false); }
  };

  const Stars = ({ k }: { k: 'overall' | 'easy' }) => (
    <div className="demo-stars" role="radiogroup" aria-label={s(k)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" role="radio" aria-checked={fb[k] === n} className={fb[k] >= n ? 'on' : ''} onClick={() => set(k, n)}>{n}</button>
      ))}
    </div>
  );
  const Choice = ({ k, opts }: { k: 'use' | 'device'; opts: string[] }) => (
    <div className="demo-choice">
      {opts.map((o) => <button key={o} type="button" aria-pressed={fb[k] === o} onClick={() => set(k, o)}>{s(o)}</button>)}
    </div>
  );

  return (
    <>
      <div className="demo-banner" role="note">
        <span>{s('bar')}</span>
        <span className="demo-actions">
          <button type="button" onClick={() => setOpen('guide')}>{s('guide')}</button>
          <button type="button" className="demo-main" onClick={() => setOpen('fb')}>{s('feedback')}</button>
          <button type="button" onClick={swap}>{mode === 'example' ? s('empty') : s('example')}</button>
        </span>
      </div>
      {open && (
        <div className="demo-overlay" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
          <div className="demo-dialog" role="dialog" aria-modal="true" aria-labelledby="demo-title">
            {open === 'guide' ? (
              <>
                <h2 id="demo-title">{s('guideTitle')}</h2>
                <p>{s('guideIntro')}</p>
                <ol>{(tx.steps as string[]).map((x) => <li key={x}>{x}</li>)}</ol>
                <div className="demo-foot">
                  <button type="button" className="btn" onClick={close}>{s('close')}</button>
                  <button type="button" className="btn btn-primary" onClick={() => setOpen('fb')}>{s('feedback')}</button>
                </div>
              </>
            ) : (
              <form onSubmit={(e) => e.preventDefault()}>
                <h2 id="demo-title">{s('fbTitle')}</h2>
                <label className="field"><span>{s('name')}</span><input className="input" value={fb.name} onChange={(e) => set('name', e.target.value)} /></label>
                <div className="field"><span>{s('overall')}</span><Stars k="overall" /></div>
                <div className="field"><span>{s('easy')}</span><Stars k="easy" /></div>
                <div className="field"><span>{s('use')}</span><Choice k="use" opts={['yes', 'maybe', 'no']} /></div>
                <div className="field"><span>{s('device')}</span><Choice k="device" opts={['phone', 'computer', 'tablet']} /></div>
                <label className="field"><span>{s('liked')}</span><textarea className="input" rows={2} value={fb.liked} onChange={(e) => set('liked', e.target.value)} /></label>
                <label className="field"><span>{s('blocked')}</span><textarea className="input" rows={3} value={fb.blocked} onChange={(e) => set('blocked', e.target.value)} /></label>
                <label className="field"><span>{s('missing')}</span><textarea className="input" rows={2} value={fb.missing} onChange={(e) => set('missing', e.target.value)} /></label>
                <p className="demo-hint">{s('sendHint')} {FEEDBACK_TO ? <>{s('sendTo')} <strong>{FEEDBACK_TO}</strong>.</> : s('replyHint')}</p>
                {copied && <p className="demo-ok" role="status">{s('copied')}</p>}
                <div className="demo-foot">
                  <button type="button" className="btn" onClick={close}>{s('close')}</button>
                  <button type="button" className="btn" onClick={copy}>{s('copy')}</button>
                  <a className="btn btn-primary" href={mailto}>{s('send')}</a>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
