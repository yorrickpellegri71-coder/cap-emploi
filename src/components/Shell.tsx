import { useEffect, useState } from 'react';
import { countNewOffers } from '../lib/api';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n';
import { dueFollowups } from '../lib/dates';
import { isPremium, takeWantedPlan } from '../lib/plans';
import { useApp } from '../lib/session';
import { Brand, LangSwitch } from './ui';

// Cinq onglets, dans l'ordre du parcours : le profil, puis tout ce qui en découle.
// Chaque onglet peut regrouper plusieurs pages, présentées en sous-onglets.
const NAV = [
  { to: '/profil', key: 'nav.profile', short: 'nav.profileShort', icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0', pages: [] as { to: string; key: string }[] },
  { to: '/offres', key: 'nav.offers', short: 'nav.offersShort', icon: 'M4 4h16v12H4zM4 4l8 7 8-7M8 20h8',
    pages: [{ to: '/offres', key: 'nav.received' }, { to: '/opportunites', key: 'nav.suggested' }] },
  { to: '/postuler', key: 'nav.apply', icon: 'M3 11 21 3l-8 18-2-8-8-2zM11 13l10-10', pages: [] },
  { to: '/historique', key: 'nav.applications', short: 'nav.applicationsShort', icon: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 3',
    pages: [{ to: '/cibles', key: 'nav.targets' }, { to: '/historique', key: 'nav.sent' }, { to: '/messages', key: 'nav.messages' }], flatOnDesktop: true },
  { to: '/semaine', key: 'nav.week', short: 'nav.weekShort', icon: 'M3 4h18v17H3zM3 9h18M8 2v4M16 2v4', pages: [] },
];

/** Onglet principal de la page affichée (une page regroupée allume son onglet). */
const tabOf = (pathname: string) => NAV.find((n) => n.to === pathname || n.pages.some((p) => p.to === pathname));

function Icon({ d }: { d: string }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
}

export function Shell() {
  const { t } = useI18n();
  const { profile, targets, updateProfile, signOut, session } = useApp();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [menu, setMenu] = useState(false);
  const due = dueFollowups(targets, profile.followup_days).length;
  const [fresh, setFresh] = useState(0);
  // Compteur des nouvelles offres reçues, rafraîchi à chaque changement de page.
  useEffect(() => { countNewOffers().then(setFresh).catch(() => undefined); }, [pathname]);
  const badge = (to: string) => (to === '/semaine' ? due : to === '/offres' ? fresh : 0);
  const current = tabOf(pathname);

  useEffect(() => { window.scrollTo(0, 0); setMenu(false); }, [pathname]);

  // Formule payante choisie à l'inscription : on propose le paiement une seule fois, après la mise en route.
  useEffect(() => {
    if (!session || isPremium(profile)) return;
    const key = `cap.planOffered.${profile.id}`;
    let offered = false;
    try { offered = localStorage.getItem(key) === '1'; localStorage.setItem(key, '1'); } catch { /* stockage indisponible */ }
    const plan = takeWantedPlan(session.user.user_metadata?.wanted_plan, offered);
    if (plan) navigate(`/tarifs?formule=${plan}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <a href="#contenu" className="sr-only">{t('nav.skip')}</a>
      <header className="topbar">
        <Brand />
        <nav className="nav" aria-label={t('nav.main')}>
          {/* Sur ordinateur, Cibles, Historique et Messages sont des onglets à part entière. */}
          {NAV.flatMap((n) => ('flatOnDesktop' in n ? n.pages : [n])).map((n) => (
            <NavLink key={n.to} to={n.to} className={({ isActive }) => (isActive || current === n ? 'active' : '')}>
              {t(n.key)}
              {badge(n.to) > 0 && <span className="pill">{badge(n.to)}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="spacer" />
        <LangSwitch onChange={(l) => void updateProfile({ ui_lang: l })} />
        <div style={{ position: 'relative' }}>
          <button type="button" className="icon-btn" aria-haspopup="true" aria-expanded={menu} aria-label={t('nav.account')} onClick={() => setMenu((m) => !m)}>
            {(profile.display_name || '·').slice(0, 1).toUpperCase()}
          </button>
          {menu && (
            <div className="popover menu">
              <Link to="/cibles">{t('nav.targets')}</Link>
              <Link to="/historique">{t('nav.sent')}</Link>
              <Link to="/messages">{t('nav.messages')}</Link>
              <Link to="/tarifs">{isPremium(profile) ? t('nav.premium') : t('nav.pricing')}</Link>
              <Link to="/conditions">{t('nav.terms')}</Link>
              <Link to="/confidentialite">{t('nav.privacy')}</Link>
              <Link to="/mentions-legales">{t('nav.legal')}</Link>
              <button type="button" onClick={() => void signOut()}>{t('nav.signout')}</button>
            </div>
          )}
        </div>
      </header>
      <main id="contenu">
        {current && current.pages.length > 1 && (
          <nav className={'flatOnDesktop' in current ? 'subnav subnav-mobile' : 'subnav'} aria-label={t(current.key)}>
            <div className="tabs subtabs">
              {current.pages.map((p) => <NavLink key={p.to} to={p.to}>{t(p.key)}</NavLink>)}
            </div>
          </nav>
        )}
        <Outlet />
      </main>
      <nav className="tabbar" aria-label={t('nav.main')}>
        {NAV.map((n) => (
          <NavLink key={n.to} to={n.to} className={() => (current === n ? 'active' : '')}>
            <Icon d={n.icon} />
            <span>{t(n.short ?? n.key)}</span>
            {badge(n.to) > 0 && <span className="pill">{badge(n.to)}</span>}
          </NavLink>
        ))}
      </nav>
    </>
  );
}
