/*
 * Réglages de connexion à la base de données en ligne (Supabase).
 * Ces deux valeurs sont publiques par conception : la sécurité vient des règles de la base
 * (chaque compte ne peut lire et modifier que ses propres données).
 * Laisser vide = l'appli fonctionne seule sur cet appareil, sans synchro.
 */
window.EDN = window.EDN || {};
EDN.CONFIG = {
  supabaseUrl: 'https://tqxnukjdecwgwezllgtt.supabase.co',
  supabaseKey: 'sb_publishable_FXU_q8oLWc77no0K1RE_5g_94ms_MOI'
};
