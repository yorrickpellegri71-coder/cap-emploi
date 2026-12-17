import { useEffect } from 'react';
import { Link, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { Shell } from './components/Shell';
import { Brand, Empty, ErrorState, Loading } from './components/ui';
import { useI18n } from './i18n';
import { refreshFeatures, useFeatures } from './lib/ai';
import { fetchFeatureStatus } from './lib/api';
import { homePath } from './lib/profileReady';
import { useSession } from './lib/session';
import { ForgotPassword, Login, NewPassword, Signup } from './pages/Auth';
import { LegalNotice, Privacy, Terms } from './pages/Legal';
import { Apply } from './pages/Apply';
import { Messages } from './pages/Messages';
import { Onboarding } from './pages/Onboarding';
import { Opportunities } from './pages/Opportunities';
import { History } from './pages/History';
import { ReceivedOffers } from './pages/ReceivedOffers';
import { Pricing } from './pages/Pricing';
import { Profile } from './pages/Profile';
import { Targets } from './pages/Targets';
import { Week } from './pages/Week';

function Splash() {
  return <div className="center-screen"><div className="auth"><Brand /><Loading /></div></div>;
}

/** Routes publiques : un utilisateur connecté est renvoyé vers l'application. */
function PublicOnly() {
  const { session, authReady, recovery } = useSession();
  if (!authReady) return <Splash />;
  if (session && recovery) return <Navigate to="/nouveau-mot-de-passe" replace />;
  return session ? <Navigate to="/" replace /> : <Outlet />;
}

/** Routes protégées : session requise, profil chargé. */
function Protected() {
  const { t } = useI18n();
  const { session, authReady, profile, dataError, reload, signOut, recovery } = useSession();
  if (!authReady) return <Splash />;
  if (session && recovery) return <Navigate to="/nouveau-mot-de-passe" replace />;
  if (!session) return <Navigate to="/connexion" replace />;
  if (dataError) {
    return (
      <div className="center-screen">
        <div className="auth stack-lg">
          <Brand />
          <ErrorState error={dataError} onRetry={() => void reload()} />
          <button type="button" className="link-btn" onClick={() => void signOut()}>{t('nav.signout')}</button>
        </div>
      </div>
    );
  }
  if (!profile) return <Splash />;
  return <Outlet />;
}

function Onboarded({ want }: { want: boolean }) {
  const { profile } = useSession();
  if (profile && profile.onboarded !== want) return <Navigate to={want ? '/bienvenue' : '/'} replace />;
  return <Outlet />;
}

/** Accueil : le profil d'abord (l'IA en a besoin), puis directement les offres. */
function Home() {
  const { profile } = useSession();
  return <Navigate to={profile ? homePath(profile) : '/profil'} replace />;
}

/** Ancienne adresse des documents : renvoie vers « Postuler » en gardant la cible. */
function ToApply() {
  const { search } = useLocation();
  return <Navigate to={`/postuler${search}`} replace />;
}

function NotFound() {
  const { t } = useI18n();
  return (
    <div className="page stack-lg">
      <h1 className="h1">{t('errors.notFound')}</h1>
      <Empty title="404" action={<Link className="btn" to="/">{t('nav.home')}</Link>} />
    </div>
  );
}

export function App() {
  // Fonctions activées sur le serveur : l'interface se met à jour dès la réponse.
  useFeatures();
  useEffect(() => { void refreshFeatures(fetchFeatureStatus); }, []);
  return (
    <Routes>
      <Route element={<PublicOnly />}>
        <Route path="/connexion" element={<Login />} />
        <Route path="/inscription" element={<Signup />} />
        <Route path="/mot-de-passe-oublie" element={<ForgotPassword />} />
      </Route>
      <Route path="/nouveau-mot-de-passe" element={<NewPassword />} />
      <Route path="/confidentialite" element={<Privacy />} />
      <Route path="/conditions" element={<Terms />} />
      <Route path="/mentions-legales" element={<LegalNotice />} />
      <Route path="/tarifs" element={<Pricing />} />
      <Route element={<Protected />}>
        <Route element={<Onboarded want={false} />}>
          <Route path="/bienvenue" element={<Onboarding />} />
        </Route>
        <Route element={<Onboarded want />}>
          <Route element={<Shell />}>
            <Route index element={<Home />} />
            <Route path="/semaine" element={<Week />} />
            <Route path="/cibles" element={<Targets />} />
            <Route path="/messages" element={<Messages />} />
            <Route path="/opportunites" element={<Opportunities />} />
            <Route path="/postuler" element={<Apply />} />
            <Route path="/historique" element={<History />} />
            <Route path="/offres" element={<ReceivedOffers />} />
            <Route path="/documents" element={<ToApply />} />
            <Route path="/profil" element={<Profile />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}
