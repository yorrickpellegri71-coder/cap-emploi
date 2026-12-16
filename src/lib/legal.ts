// Identité de l'éditeur, affichée dans les mentions légales, les conditions générales et la confidentialité.
// À compléter dès l'immatriculation de la SARL-S : un champ vide s'affiche « en cours d'immatriculation ».
export const LEGAL = {
  /** Personne responsable de la publication. */
  editor: 'Yorrick Pellegri',
  /** Raison sociale (ex. « Cap Emploi SARL-S »), vide tant que la société n'est pas créée. */
  company: '',
  /** Adresse postale complète du siège. */
  address: 'Luxembourg',
  /** Numéro RCS Luxembourg (ex. B123456). */
  rcs: '',
  /** Numéro de TVA intracommunautaire (ex. LU12345678). */
  vat: '',
  /** Numéro d'autorisation d'établissement (ministère de l'Économie). */
  permit: '',
  /** Adresse de contact (demande de Yorrick, 2026-11-23). */
  email: 'yorrickpellegri71@gmail.com',
  /** Hébergeur du site (adresse publique de l'application). */
  host: 'GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA (GitHub Pages)',
  /** Base de données et comptes. */
  database: 'Supabase, Inc. (serveurs dans l’Union européenne)',
  /** Date de la version des textes, au format AAAA-MM-JJ. */
  updated: '2026-12-16',
} as const;
