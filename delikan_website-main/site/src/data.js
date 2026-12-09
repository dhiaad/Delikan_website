// Mise en ligne : adresse du site (sitemap, image de partage, liens canoniques) et outil de mesure d'audience.
// À compléter avant la publication.
export const SITE = {
  url: 'https://cabinet-delikan.fr', // adresse définitive du site, sans « / » final
  // Mesure d'audience respectueuse de la vie privée, chargée seulement après accord dans la bannière cookies.
  // Plausible : { provider: 'plausible', domain: 'cabinet-delikan.fr' } ; Matomo : { provider: 'matomo', url, siteId }.
  analytics: null,
}

export const CABINET = {
  name: 'DELIKAN',
  doctor: 'Dr Ibrahim Delikan',
  title: 'Chirurgien-dentiste',
  diploma: 'D.U. Implantologie orale (Lyon) · C.E.S. Parodontologie (Nantes)',
  rpps: '10108619593',
  annuaire: 'https://www.sante.fr/chirurgie-dentaire/saint-esteve/dr-delikan-ibrahim',
  street: '9 rue de l’Industrie',
  city: '66240 Saint-Estève',
  phone: '04 48 22 14 24',
  phoneHref: 'tel:+33448221424',
  doctolib: 'https://www.doctolib.fr/dentiste/saint-esteve/ibrahim-delikan',
  // Lien de l'agent WhatsApp du cabinet (https://wa.me/…). Vide tant qu'il n'est pas branché.
  whatsapp: '',
  maps: 'https://www.google.com/maps/place/Dr.+Delikan+Ibrahim+-+Chirurgien+Dentiste/@42.7161408,2.8527608,17z',
  mapsEmbed: 'https://www.google.com/maps?q=42.7161369,2.8553357&z=16&output=embed',
}

// Le site est découpé en pages courtes, dans l'ordre du parcours d'un patient. Chaque page liste ses sections.
// `bar` : libellé dans la barre du haut. L'accueil reste accessible par le logo.
export const PAGES = [
  {
    id: 'accueil',
    seo: 'Cabinet dentaire du Dr Ibrahim Delikan à Saint-Estève (66240) : implantologie, chirurgie dentaire, parodontologie et soins pour toute la famille. Rendez-vous sur Doctolib ou au 04 48 22 14 24.',
    label: 'Accueil',
    desc: 'Le cabinet en un coup d’œil',
    sections: ['bienvenue', 'explorer'],
  },
  {
    id: 'cabinet',
    seo: 'Le cabinet dentaire de Saint-Estève : deux salles de soins, radio 3D et empreinte numérique sur place, nos engagements et le déroulement de votre première visite.',
    label: 'Le cabinet',
    bar: 'Le cabinet',
    desc: 'Les lieux, nos engagements, votre première visite',
    title: 'Votre cabinet',
    em: 'à Saint-Estève.',
    lead: 'Deux salles de soins, une radio 3D et une caméra d’empreinte numérique sur place, et une équipe qui prend le temps de vous recevoir et de vous expliquer.',
    sections: ['visite', 'engagements', 'etapes'],
  },
  {
    id: 'soins',
    seo: 'Implantologie, chirurgie, greffe osseuse, parodontologie, prothèses, soins conservateurs, blanchiment et prévention : les soins du cabinet dentaire du Dr Delikan à Saint-Estève.',
    label: 'Les soins',
    bar: 'Soins',
    desc: 'Implants, chirurgie et soins de la famille',
    title: 'Les soins',
    em: 'au cabinet.',
    lead: 'L’implantologie et la chirurgie dentaire au cœur de la pratique, et tous les soins du quotidien autour.',
    sections: ['soins'],
  },
  {
    id: 'implantologie',
    seo: 'Remplacer une ou plusieurs dents par des implants à Saint-Estève : bilan en 3D, plan de traitement et devis, pose de l’implant, couronne et suivi, réalisés au cabinet.',
    label: 'Implantologie',
    bar: 'Implantologie',
    desc: 'Le traitement implantaire, pas à pas',
    title: 'Implantologie',
    em: '& chirurgie.',
    lead: 'Remplacer une ou plusieurs dents par des implants, de l’étude du cas jusqu’au suivi, chirurgie comprise.',
    sections: ['film', 'implants'],
  },
  {
    id: 'docteur',
    seo: 'Dr Ibrahim Delikan, chirurgien-dentiste à Saint-Estève : diplômé en 1995, huit formations universitaires en France, implantologie et chirurgie au cœur de sa pratique.',
    label: 'Dr Delikan',
    bar: 'Dr Delikan',
    desc: 'Parcours, formation et approche',
    title: 'Dr Ibrahim Delikan,',
    em: 'chirurgien-dentiste.',
    lead: 'Diplômé à Damas en 1995, puis huit formations universitaires en France, de Toulouse à Lyon. L’implantologie et la chirurgie au cœur de sa pratique.',
    sections: ['docteur'],
  },
  {
    id: 'contact',
    seo: 'Horaires, adresse, accès et prise de rendez-vous du cabinet dentaire du Dr Delikan à Saint-Estève, et réponses aux questions fréquentes.',
    label: 'Contact',
    bar: 'Contact',
    desc: 'Horaires, accès, questions fréquentes',
    title: 'Contact',
    em: '& accès.',
    lead: 'Prendre rendez-vous, venir au cabinet, et trouver les réponses aux questions les plus fréquentes.',
    sections: ['infos', 'faq'],
  },
  // Pages légales : accessibles depuis le pied de page, absentes de la barre et du menu.
  {
    id: 'mentions-legales',
    seo: 'Mentions légales du site du cabinet dentaire du Dr Ibrahim Delikan, chirurgien-dentiste à Saint-Estève.',
    hidden: true,
    label: 'Mentions légales',
    desc: 'Éditeur, hébergeur, règles professionnelles',
    title: 'Mentions',
    em: 'légales.',
    lead: 'Informations prévues par la loi pour la confiance dans l’économie numérique (LCEN, art. 6) et par le Code de la santé publique.',
    sections: ['mentions'],
  },
  {
    id: 'confidentialite',
    seo: 'Politique de confidentialité (RGPD) et cookies du site du cabinet dentaire du Dr Ibrahim Delikan.',
    hidden: true,
    label: 'Confidentialité',
    desc: 'Données personnelles et cookies',
    title: 'Confidentialité',
    em: '& cookies.',
    lead: 'Ce site ne collecte aucune donnée de santé et ne dépose aucun cookie sans votre accord.',
    sections: ['confidentialite'],
  },
  {
    id: 'cgu',
    seo: 'Conditions générales d’utilisation du site du cabinet dentaire du Dr Ibrahim Delikan à Saint-Estève.',
    hidden: true,
    label: 'Conditions d’utilisation',
    desc: 'Règles d’utilisation du site',
    title: 'Conditions',
    em: 'd’utilisation.',
    lead: 'Les règles qui encadrent la consultation de ce site d’information du cabinet dentaire.',
    sections: ['cgu'],
  },
]
// Pages visibles dans la navigation (menu, cartes de l'accueil, page suivante).
export const NAV_PAGES = PAGES.filter((p) => !p.hidden)

export const LEGAL = {
  editeur: 'Dr Ibrahim Delikan, chirurgien-dentiste, exerçant à titre libéral',
  email: 'cabinetdelikan@gmail.com',
  siret: '951 557 701 00046',
  structure: null, // forme d'exercice si société (SELARL, SCM…), sinon laisser null
  diplome: 'Diplôme de docteur en chirurgie dentaire, faculté dentaire de l’université de Damas (Syrie), 1995',
  ordre: 'Ordre national des chirurgiens-dentistes, conseil départemental des Pyrénées-Orientales',
  directeur: 'Dr Ibrahim Delikan',
  hebergeur: 'Cloudflare, Inc., 101 Townsend Street, San Francisco, CA 94107, États-Unis · +1 888 993 5273 · cloudflare.com',
  conception: 'Site conçu sur mesure pour le cabinet.',
  accessibilite: null, // accès au cabinet : plain-pied, ascenseur, place PMR… (registre public d'accessibilité)
  convention: 'Votre chirurgien-dentiste est conventionné.',
}

// Honoraires : au moins 5 à 10 prestations les plus pratiquées (recommandations ordinales, art. R.4127-240 CSP).
// `prix: null` = à compléter. Les soins conventionnés suivent les tarifs de l'Assurance Maladie ;
// les prothèses, implants et blanchiment sont à honoraires libres, annoncés par devis.
export const HONORAIRES = {
  conventionnes: [
    { acte: 'Consultation', prix: null },
    { acte: 'Détartrage complet', prix: null },
    { acte: 'Soin d’une carie (une face)', prix: null },
    { acte: 'Dévitalisation d’une molaire', prix: null },
    { acte: 'Extraction d’une dent permanente', prix: null },
  ],
  libres: [
    { acte: 'Couronne céramique', prix: null },
    { acte: 'Implant (pose, hors couronne)', prix: null },
    { acte: 'Couronne sur implant', prix: null },
    { acte: 'Prothèse amovible complète (une arcade)', prix: null },
    { acte: 'Blanchiment (non remboursé)', prix: null },
  ],
  paiements: null, // ex. ['Carte bancaire', 'Espèces', 'Chèque'] — aucun mode ne peut être imposé
}

export const SECTIONS = [
  { id: 'bienvenue', label: 'Bienvenue', desc: 'Notre approche du soin' },
  { id: 'explorer', label: 'Explorer', desc: 'Les pages du site' },
  { id: 'visite', label: 'Visite du cabinet', desc: 'Accueil, salles de soins, radio 3D en images' },
  { id: 'engagements', label: 'Nos engagements', desc: 'Hygiène, transparence, suivi dans la durée' },
  { id: 'etapes', label: 'Votre première visite', desc: 'Du rendez-vous au plan de traitement' },
  { id: 'soins', label: 'Les soins', desc: 'Implants, chirurgie et soins' },
  { id: 'film', label: 'L’implant en images', desc: 'De la racine à la dent, en trois pièces' },
  { id: 'implants', label: 'Le traitement', desc: 'Avantages et étapes' },
  { id: 'docteur', label: 'Le praticien', desc: 'Parcours et formation' },
  { id: 'infos', label: 'Nous trouver', desc: 'Horaires, plan d’accès, téléphone' },
  { id: 'faq', label: 'Questions fréquentes', desc: 'Remboursements, urgences, implants' },
  { id: 'mentions', label: 'Mentions légales', desc: '' },
  { id: 'confidentialite', label: 'Confidentialité', desc: '' },
  { id: 'cgu', label: 'Conditions d’utilisation', desc: '' },
]

export const pageOf = (sectionId) => PAGES.find((p) => p.sections.includes(sectionId)) || PAGES[0]

// Index affiché dans les étiquettes de section (« 02 — Engagements »), relatif à sa page.
export const sectionIndex = (id) => String(pageOf(id).sections.indexOf(id) + 1).padStart(2, '0')

// Photos à prendre. Tant que `ready` est faux, le site affiche un cadre avec la consigne à la place.
// Pour mettre une photo en place : déposer `public/media/<nom>.jpg`, lancer `node scripts/optimize-images.mjs`,
// puis passer `ready: true`.
export const PHOTOS = {
  portrait: {
    ready: true,
    title: 'Portrait officiel du Dr Delikan',
    format: 'Vertical 4:5',
    brief:
      'Le Dr Delikan en costume sombre, chemise claire, debout et bras croisés ou mains jointes, cadré à mi-cuisses. Regard assuré vers l’objectif, fond sobre (mur clair du cabinet ou fond studio), lumière douce sur le côté.',
    tips: ['Photographe conseillé', 'Costume ajusté, sans cravate voyante', 'Pas de flash direct'],
  },
  hero: {
    ready: true,
    title: 'Le praticien au travail',
    format: 'Horizontal 16:9',
    brief:
      'Le Dr Delikan au fauteuil avec son assistante, en plein soin. Le patient est vu de dos ou de profil, sans visage reconnaissable. Toute la salle est éclairée.',
    tips: ['Un membre de l’équipe joue le patient', 'Autorisation écrite de chaque personne visible', 'Aucun écran ni dossier lisible'],
  },
  entree: {
    ready: true,
    title: 'L’entrée du cabinet',
    format: 'Vertical 4:5',
    brief:
      'La façade et la porte d’entrée en plein jour, avec la plaque lisible et les arbres. Prise du trottoir d’en face, le matin, quand le soleil éclaire la façade.',
    tips: ['Aucune voiture devant', 'Ciel dégagé', 'Téléphone bien droit'],
  },
  accueil: {
    ready: true,
    title: 'L’accueil',
    format: 'Vertical 4:5',
    brief: 'Le comptoir d’accueil, rangé, avec si possible la secrétaire souriante derrière.',
    tips: ['Ranger papiers et câbles', 'Autorisation écrite de la personne photographiée'],
  },
  attente: {
    ready: true,
    title: 'La salle d’attente',
    format: 'Vertical 4:5',
    brief: 'La salle d’attente vide et lumineuse, prise depuis un angle de la pièce pour montrer l’espace.',
    tips: ['Coussins et magazines bien rangés', 'Lumière du jour'],
  },
  // Photos provisoires de la page Cabinet : photos libres de droit (Unsplash) en attendant celles du cabinet.
  // Stérilisation : Ozkan Guner. Devis : Harold Hisona. Licence Unsplash (gratuite, sans mention obligatoire).
  // Pour les remplacer : déposer la vraie photo sous le même nom dans public/media et relancer l'optimisation.
  sterilisation: {
    ready: true,
    title: 'La stérilisation',
    format: 'Vertical 4:5',
    brief: 'Les instruments emballés en sachets, à la sortie de l’autoclave, sur le plan de travail de la salle de stérilisation.',
    tips: ['Lumière du jour', 'Plan de travail dégagé'],
  },
  devis: {
    ready: true,
    title: 'Le devis expliqué',
    format: 'Vertical 4:5',
    brief: 'Le Dr Delikan montre un devis ou une radio à un patient vu de dos, au bureau de consultation.',
    tips: ['Patient sans visage reconnaissable', 'Document non lisible'],
  },
  controle: {
    ready: true,
    title: 'Le contrôle',
    format: 'Carré 1:1',
    brief: 'Examen de contrôle au miroir, en gros plan sur le sourire.',
  },
  'soins-2': {
    ready: true,
    title: 'La salle de soins',
    format: 'Vertical 4:5',
    brief: 'Le fauteuil principal en position d’accueil, plateau propre, scialytique éteint, vu de trois quarts.',
    tips: ['Plans de travail dégagés', 'Pas d’instruments visibles'],
  },
  'soins-1': {
    ready: true,
    title: 'La seconde salle de soins',
    format: 'Vertical 4:5',
    brief: 'Le second fauteuil, dans le même cadrage que la première salle pour que les deux photos se répondent.',
    tips: ['Même heure et même lumière que la photo précédente'],
  },
  radio: {
    ready: true,
    title: 'La radio 3D',
    format: 'Vertical 4:5',
    brief: 'L’appareil de radiographie 3D en entier, porte ouverte, pièce bien éclairée. Si possible, l’écran affiche une image 3D anonyme.',
    tips: ['Reculer au maximum', 'Aucun écran patient visible'],
  },
  // Secondes photos de la visite, affichées au survol (ou au toucher) de chaque pièce.
  'entree-b': { ready: true, title: 'L’entrée, vue du portail' },
  'accueil-b': { ready: true, title: 'Le couloir d’accueil' },
  'attente-b': { ready: true, title: 'Coin de la salle d’attente' },
  'soins-2-b': { ready: true, title: 'Le poste de la salle de soins' },
  'radio-b': { ready: true, title: 'La salle de radio' },
  'soins-1-b': { ready: true, title: 'Le fauteuil de la seconde salle' },
}

// Le praticien. Bio rédigée à partir des diplômes connus : à faire relire par le Dr Delikan.
export const DOCTOR = {
  chiffres: [
    // Chaque chiffre doit pouvoir être justifié (diplômes) en cas de demande de l'Ordre.
    { n: '12', t: 'années d’études supérieures' },
    { n: '8', t: 'formations universitaires en France, de 2002 à 2023' },
    { n: '4', t: 'diplômes universitaires en implantologie et parodontologie' },
    { n: '5', t: 'universités : Toulouse, Bordeaux, Créteil, Nantes et Lyon' },
  ],
  intro:
    'Diplômé de la faculté dentaire de Damas en 1995, le Dr Ibrahim Delikan a complété son parcours par huit formations universitaires en France, de Toulouse à Lyon. L’implantologie et la chirurgie dentaire sont au cœur de sa pratique.',
  approche:
    'Au cabinet de Saint-Estève, il réalise lui-même chaque étape, de la chirurgie à la pose de la dent définitive, et soigne aussi toute la famille au quotidien. Sa règle : expliquer avant d’agir, proposer plusieurs options quand elles existent, et ne jamais presser une décision.',
  // Propos du Dr Delikan, reformulés avec lui (à faire valider avant la mise en ligne).
  citations: [
    'Je suis implantologue, mais mon premier objectif reste de conserver vos dents naturelles le plus longtemps possible.',
    'L’urgence dentaire est un droit pour le patient. L’accueillir est un devoir pour le praticien.',
  ],
  domaines: [
    { title: 'Implantologie', text: 'Le cœur de sa pratique : quatre formations universitaires, de la dent unitaire à l’arcade complète.' },
    { title: 'Odontologie chirurgicale', text: 'Extractions complexes, dents de sagesse, greffes osseuses et comblements de sinus.' },
    { title: 'Parodontologie', text: 'C.E.S. de l’université de Nantes : gencives, déchaussement, traitement de la parodontite, maintenance.' },
    { title: 'Soins de toute la famille', text: 'Prévention, soins courants, odontologie pédiatrique, prothèses et blanchiment.' },
  ],
}

// Formation du Dr Delikan (liste fournie par le praticien), de la plus récente à la plus ancienne.
// Les dates sont celles qu'il a indiquées ; certaines diffèrent des copies de diplômes fournies : à faire valider.
export const FORMATIONS = [
  { year: '2023', title: 'D.U. Implantologie orale', school: 'Faculté de médecine de Lyon' },
  { year: '2021', title: 'D.U. Implantologie et parodontologie', school: 'Faculté dentaire de Lyon' },
  { year: '2019', title: 'C.E.S. Parodontologie', school: 'Faculté dentaire de Nantes' },
  { year: '2018', title: 'Attestation universitaire en implantologie orale', school: 'Faculté dentaire de Nantes' },
  { year: '2004', title: 'D.I.U. Odontologie pédiatrique approfondie', school: 'Faculté dentaire de Bordeaux' },
  { year: '2003', title: 'D.U. Implantologie orale et maxillo-faciale', school: 'Faculté de médecine de Créteil' },
  { year: '2003', title: 'C.E.S. Biomatériaux', school: 'Faculté dentaire de Toulouse' },
  { year: '2002', title: 'D.U. Pathologie bucco-faciale', school: 'Faculté de médecine de Toulouse' },
  { year: '1995', title: 'Diplôme de docteur en chirurgie dentaire', school: 'Faculté dentaire de Damas (Syrie)' },
]

// Qualifications vérifiables (annuaire santé.fr, Assurance Maladie).
export const QUALIFS = [
  {
    key: 'ordre',
    sigle: 'CD',
    title: 'Chirurgien-dentiste inscrit à l’Ordre',
    org: 'RPPS n° 10108619593',
    link: { href: 'https://www.sante.fr/chirurgie-dentaire/saint-esteve/dr-delikan-ibrahim', label: 'Vérifier sur santé.fr' },
  },
  {
    key: 'conv',
    sigle: 'AM',
    title: 'Cabinet conventionné',
    org: 'Assurance Maladie',
  },
]

// Horaires issus de l'annuaire public (Askara) : à faire valider par le cabinet.
export const HOURS = [
  { day: 'Lundi', time: '8h30 – 13h00' },
  { day: 'Mardi', time: '8h30 – 13h00' },
  { day: 'Mercredi', time: '8h30 – 13h00' },
  { day: 'Jeudi', time: '8h30 – 13h00' },
  { day: 'Vendredi', time: '8h30 – 13h00' },
  { day: 'Samedi', time: 'Fermé' },
  { day: 'Dimanche', time: 'Fermé' },
]

// L'implantologie et l'odontologie chirurgicale sont le cœur de la pratique : elles ouvrent la liste.
export const SOINS = [
  {
    title: 'Implantologie',
    text: 'Le cœur de la pratique du Dr Delikan, titulaire de trois diplômes universitaires en implantologie. Remplacer une ou plusieurs dents manquantes par des implants, avec un plan de traitement clair et personnalisé.',
    tag: 'Cœur de pratique',
    points: [
      'Remplacement d’une dent, de plusieurs dents ou de toute une arcade',
      'Étude du volume osseux en 3D, grâce à la radio 3D du cabinet',
      'Pose de l’implant au cabinet, sous anesthésie locale',
      'Couronne ou bridge fixé sur implants : une dent fixe, sans toucher aux dents voisines',
    ],
  },
  {
    title: 'Odontologie chirurgicale',
    text: 'Extractions, dents de sagesse et interventions chirurgicales réalisées au cabinet, sous anesthésie locale, avec des consignes claires avant et après.',
    tag: 'Cœur de pratique',
    points: [
      'Extractions simples et complexes',
      'Dents de sagesse, y compris incluses',
      'Dégagement de dents retenues dans l’os',
      'Consignes écrites et suivi après l’intervention',
    ],
  },
  {
    title: 'Greffe osseuse et sinus',
    text: 'Quand l’os manque pour poser un implant, il peut être reconstruit. Ces interventions préparent un terrain solide et durable.',
    tag: 'Chirurgie',
    points: [
      'Greffe et comblement osseux',
      'Comblement de sinus (sinus lift)',
      'Préservation de l’os au moment d’une extraction',
      'Choix de la technique d’après l’examen en 3D',
    ],
  },
  {
    title: 'Parodontologie',
    text: 'Traiter les gencives et l’os qui soutiennent les dents. Des gencives qui saignent ou des dents qui se déchaussent sont des signaux à ne pas laisser de côté. Le Dr Delikan est titulaire d’un C.E.S. de parodontologie.',
    points: [
      'Bilan parodontal complet : mesure des poches, radiographies',
      'Détartrage approfondi et surfaçage des racines',
      'Chirurgie parodontale lorsque c’est nécessaire',
      'Maintenance régulière pour stabiliser les résultats',
    ],
  },
  {
    title: 'Prothèses',
    text: 'Couronnes, bridges et prothèses pour retrouver confort de mastication et sourire, sur dents naturelles ou sur implants. Un devis détaillé vous est remis avant tout traitement.',
    points: [
      'Empreintes numériques à la caméra intra-orale, sans pâte',
      'Couronnes et bridges sur implants',
      'Prothèses amovibles stabilisées sur implants',
      'Couronnes céramiques, inlays et onlays sur dents naturelles',
      'Prothèses amovibles partielles ou complètes',
      'Solutions du panier « 100 % Santé » quand elles sont adaptées',
    ],
  },
  {
    title: 'Suivi des implants',
    text: 'Un implant se soigne comme une dent naturelle. Des contrôles réguliers permettent de le garder en bonne santé sur la durée.',
    points: [
      'Contrôle clinique et radiographique',
      'Nettoyage professionnel autour des implants',
      'Prévention et traitement de la péri-implantite',
    ],
  },
  {
    title: 'Soins conservateurs',
    text: 'Caries, dévitalisations, reconstitutions : préserver vos dents naturelles reste toujours la priorité.',
    points: [
      'Traitement des caries avec des matériaux couleur dent',
      'Traitement de racine (dévitalisation)',
      'Reconstitution des dents fragilisées',
      'Prise en charge des douleurs dentaires',
    ],
  },
  {
    title: 'Blanchiment',
    text: 'Éclaircir la teinte de vos dents en toute sécurité, après un bilan de santé des dents et des gencives.',
    points: ['Bilan préalable et choix de la méthode', 'Blanchiment encadré par le praticien', 'Conseils pour garder le résultat'],
  },
  {
    title: 'Prévention & détartrage',
    text: 'Bilans réguliers, détartrage et conseils d’hygiène pour garder des dents saines longtemps.',
    points: [
      'Contrôle et détartrage conseillés une fois par an',
      'Conseils de brossage adaptés à chacun',
      'Examens de prévention M’T dents pour les enfants et les jeunes',
    ],
  },
]

// Mise en avant : le traitement implantaire, du bilan au suivi.
export const FOCUS = {
  avantages: [
    { title: 'Des dents fixes', text: 'Fini la prothèse qui bouge : on mange, on parle et on sourit sans y penser.' },
    { title: 'Les dents voisines préservées', text: 'Contrairement à un bridge classique, il n’est pas nécessaire de tailler les dents saines.' },
    { title: 'L’os entretenu', text: 'L’implant sollicite l’os de la mâchoire, qui se résorbe moins qu’en l’absence de dent.' },
    { title: 'Un aspect naturel', text: 'La couronne est réalisée sur mesure, dans la teinte de vos dents.' },
  ],
  etapes: [
    { title: 'Consultation et bilan', text: 'Examen, puis radio 3D au cabinet pour mesurer précisément l’os disponible.' },
    { title: 'Plan de traitement et devis', text: 'Les options vous sont expliquées, avec un devis détaillé avant toute décision.' },
    {
      title: 'Guide chirurgical',
      text: 'Conçu sur mesure d’après la radio 3D, il garantit la longueur et le diamètre choisis pour l’implant, ainsi que son orientation et son axe de pose.',
    },
    { title: 'Pose de l’implant', text: 'Sous anesthésie locale, au cabinet. Une dent provisoire peut être prévue.' },
    { title: 'Cicatrisation', text: 'L’implant se lie à l’os pendant quelques mois, selon les situations.' },
    { title: 'Dent définitive', text: 'La couronne ou le bridge est fixé sur l’implant.' },
    { title: 'Suivi', text: 'Des contrôles réguliers pour garder l’implant en bonne santé.' },
  ],
}

// Ce sur quoi le cabinet s'engage au quotidien.
export const ENGAGEMENTS = [
  {
    title: 'Hygiène et stérilisation',
    img: 'sterilisation',
    text: 'Stérilisation et traçabilité des instruments selon les règles en vigueur, avec le même protocole pour chaque patient.',
  },
  {
    title: 'Équipement sur place',
    img: 'soins-2-b',
    text: 'Radio 3D et caméra d’empreinte numérique au cabinet : l’imagerie est faite sur place, et les empreintes se prennent sans pâte.',
  },
  {
    title: 'Des devis clairs',
    img: 'devis',
    text: 'Cabinet conventionné : un devis détaillé est remis avant tout traitement prothétique ou implantaire, avec la part remboursée.',
  },
  {
    title: 'Le temps d’expliquer',
    img: 'hero',
    text: 'Vous savez ce qui est fait, pourquoi, et quelles sont les alternatives. Aucune décision n’est prise à votre place.',
  },
  {
    title: 'Un suivi sur le long terme',
    img: 'controle',
    text: 'Le traitement ne s’arrête pas à la pose : contrôles réguliers, maintenance des implants et des gencives, pour des résultats qui durent.',
  },
]

export const FAQ = [
  {
    q: 'Comment prendre rendez-vous ?',
    a: 'En ligne sur Doctolib, à toute heure, ou par téléphone au secrétariat. Les consultations se font uniquement sur rendez-vous.',
  },
  {
    q: 'Que faut-il apporter au premier rendez-vous ?',
    a: 'Votre carte Vitale, votre attestation de mutuelle, vos radiographies récentes si vous en avez, et la liste de vos traitements en cours.',
  },
  {
    q: 'Mes soins sont-ils remboursés ?',
    a: 'Le cabinet est conventionné. Les soins courants (consultation, détartrage, caries, extractions) sont remboursés par l’Assurance Maladie sur la base des tarifs conventionnels. Pour les prothèses et les implants, un devis détaillé vous est remis pour que votre mutuelle puisse vous indiquer sa participation.',
  },
  {
    q: 'Que faire en cas d’urgence dentaire ?',
    a: 'Appelez le cabinet aux heures d’ouverture : nous faisons notre possible pour vous recevoir rapidement. Le soir, le week-end et les jours fériés, composez le 15.',
  },
  {
    q: 'La pose d’un implant est-elle douloureuse ?',
    a: 'L’intervention se fait sous anesthésie locale : elle est en général peu ou pas douloureuse. Les jours suivants, une gêne ou un gonflement modérés sont possibles ; ils se gèrent avec les médicaments prescrits.',
  },
  {
    q: 'On m’a dit que je n’avais pas assez d’os pour un implant. Est-ce possible quand même ?',
    a: 'Souvent, oui. Une greffe osseuse ou un comblement de sinus permet de reconstruire l’os avant ou pendant la pose de l’implant. Le bilan radiologique indique la technique adaptée à votre cas.',
  },
  {
    q: 'Combien de temps dure un implant ?',
    a: 'Une revue scientifique de référence (Howe et al., Journal of Dentistry, 2019) estime qu’environ 93 à 96 % des implants sont toujours en place 10 ans après leur pose. Ce chiffre est une moyenne : une bonne hygiène, des contrôles réguliers et l’arrêt du tabac comptent beaucoup, et le risque augmente avec l’âge et certaines maladies.',
    source: 'https://doi.org/10.1016/j.jdent.2019.03.008',
  },
  {
    q: 'Mes gencives saignent au brossage, est-ce grave ?',
    a: 'C’est le signe d’une inflammation. Prise tôt, elle se soigne bien ; laissée sans traitement, elle peut entraîner un déchaussement. Un bilan parodontal permet de faire le point.',
  },
  {
    q: 'Recevez-vous les enfants ?',
    a: 'Oui, le cabinet prend en charge toute la famille. Les examens de prévention M’T dents de l’Assurance Maladie sont pris en charge à 100 %.',
  },
]

// `img` correspond aux fichiers générés par scripts/optimize-images.mjs.
export const VISITE = [
  { img: 'entree', img2: 'entree-b', alt2: 'Le portail du cabinet et la porte d’entrée, au fond de la cour arborée', alt: 'L’entrée du cabinet dentaire, avec la plaque du Dr Ibrahim Delikan, sous les arbres', title: 'L’entrée', text: 'Un cabinet au calme, à l’ombre des arbres, facile d’accès.' },
  { img: 'accueil', img2: 'accueil-b', alt2: 'Le couloir lumineux qui mène de l’entrée aux salles', alt: 'La secrétaire du cabinet à l’accueil, au téléphone', title: 'L’accueil', text: 'Notre équipe vous reçoit et répond à toutes vos questions.' },
  { img: 'attente', img2: 'attente-b', alt2: 'Fauteuils en velours et grande fougère dans la salle d’attente', alt: 'La salle d’attente lumineuse, avec ses fauteuils et sa table basse', title: 'La salle d’attente', text: 'Un espace chaleureux pour patienter en toute sérénité.' },
  { img: 'soins-2', img2: 'soins-2-b', alt2: 'Le fauteuil, l’écran et la caméra d’empreinte numérique de la salle de soins', alt: 'La salle de soins : fauteuil dentaire, poste de travail et écran', title: 'La salle de soins', text: 'Un équipement moderne dans un environnement lumineux.' },
  { img: 'soins-1', img2: 'soins-1-b', alt2: 'Le fauteuil gris de la seconde salle de soins, la radio murale et la fenêtre sur les arbres', alt: 'La seconde salle de soins : fauteuil dentaire gris, bureau de consultation et meubles blancs, sous une fenêtre', title: 'Le second fauteuil', text: 'Deux salles de soins pour mieux vous recevoir.' },
  { img: 'radio', img2: 'radio-b', alt2: 'Le Dr Delikan lance une radio depuis l’extérieur de la salle de radiologie', alt: 'L’appareil de radiographie 3D du cabinet, avec une radio panoramique à l’écran', title: 'La radio 3D', text: 'Une imagerie en trois dimensions sur place, pour un diagnostic précis.' },
]

// Galerie de la page « Le cabinet » : la caméra d'empreinte d'abord, puis la visite dans l'ordre du patient.
// Textes factuels, sans superlatif (règles de communication de l'Ordre).
export const GALERIE = [
  {
    img: 'entree',
    img2: 'entree-b',
    alt2: 'Le portail du cabinet et la porte d’entrée, au fond de la cour arborée',
    kind: 'Extérieur',
    alt: 'L’entrée du cabinet dentaire, avec la plaque du Dr Ibrahim Delikan, sous les arbres',
    title: 'L’entrée',
    text: 'Un cabinet au calme, à l’ombre des arbres, facile d’accès.',
  },
  {
    img: 'accueil',
    img2: 'accueil-b',
    alt2: 'Le couloir lumineux qui mène de l’entrée aux salles',
    kind: 'Accueil',
    alt: 'La secrétaire du cabinet à l’accueil, au téléphone',
    title: 'L’accueil',
    text: 'Notre équipe vous reçoit et répond à toutes vos questions.',
  },
  {
    img: 'attente',
    img2: 'attente-b',
    alt2: 'Fauteuils en velours et grande fougère dans la salle d’attente',
    kind: 'Attente',
    alt: 'La salle d’attente lumineuse, avec ses fauteuils et sa table basse',
    title: 'La salle d’attente',
    text: 'Un espace chaleureux pour patienter en toute sérénité.',
  },
  {
    img: 'soins-2',
    kind: 'Soins',
    alt: 'La salle de soins : fauteuil dentaire, poste de travail et écran',
    title: 'La salle de soins',
    text: 'Un équipement moderne dans un environnement lumineux.',
  },
  {
    img: 'soins-1',
    img2: 'soins-1-b',
    alt2: 'Le fauteuil gris de la seconde salle de soins, la radio murale et la fenêtre sur les arbres',
    kind: 'Soins',
    alt: 'La seconde salle de soins : fauteuil dentaire gris, bureau de consultation et meubles blancs, sous une fenêtre',
    title: 'Le second fauteuil',
    text: 'Deux salles de soins pour mieux vous recevoir.',
  },
  {
    img: 'radio',
    img2: 'radio-b',
    alt2: 'Le Dr Delikan lance une radio depuis l’extérieur de la salle de radiologie',
    kind: 'Imagerie',
    alt: 'L’appareil de radiographie 3D du cabinet, avec une radio panoramique à l’écran',
    title: 'La radio 3D',
    text: 'Une imagerie en trois dimensions sur place, pour un diagnostic précis.',
  },
  {
    img: 'soins-2-b',
    kind: 'Équipement',
    alt: 'La caméra d’empreinte numérique sur son poste, à côté du fauteuil de la salle de soins',
    title: 'La caméra d’empreinte',
    text: 'Plus de pâte à empreinte : une petite caméra enregistre vos dents en 3D en quelques minutes. L’empreinte numérique est plus confortable et sert directement à concevoir vos couronnes et vos prothèses.',
  },
]

// Page « Le cabinet » (v2/CabinetPage.jsx) : une galerie d'art du cabinet, presque sans texte.
// Chaque œuvre : sa photo, le titre et la phrase de son cartel, le texte alternatif, et sa taille sur le mur
// (l : grande et centrée, m : à gauche, s : à droite, duo : une grande photo et une seconde plus petite à côté).
export const CABINET_PAGE = {
  title: 'Le cabinet',
  sub: 'Une visite en images.',
  oeuvres: [
    {
      img: 'entree-b',
      title: 'Aperçu de l’extérieur',
      text: 'Le cabinet, au calme, au fond d’une cour arborée.',
      alt: 'Le portail du cabinet et la porte d’entrée, au fond de la cour arborée',
      size: 'l',
    },
    {
      img: 'accueil-b',
      title: 'Bienvenue',
      text: 'Un couloir lumineux qui mène à toutes les salles.',
      alt: 'L’entrée du cabinet, un couloir lumineux qui mène aux salles',
      size: 'm',
    },
    {
      img: 'accueil',
      title: 'L’accueil',
      text: 'Notre secrétaire vous reçoit et répond à vos questions.',
      alt: 'La secrétaire du cabinet à l’accueil, au téléphone',
      size: 's',
    },
    {
      img: 'attente',
      title: 'Un espace chaleureux',
      text: 'La salle d’attente, pour patienter au calme.',
      alt: 'La salle d’attente lumineuse, avec ses fauteuils et sa table basse',
      size: 'duo',
      img2: 'attente-b',
      alt2: 'Fauteuils en velours et grande fougère dans la salle d’attente',
    },
    {
      img: 'soins-2',
      title: 'Le cabinet 1',
      text: 'La salle de soins, avec sa caméra d’empreinte numérique.',
      alt: 'La première salle de soins : fauteuil dentaire, poste de travail et écran',
      size: 'duo',
      img2: 'soins-2-b',
      alt2: 'La caméra d’empreinte numérique sur son poste, à côté du fauteuil',
    },
    {
      img: 'soins-1',
      title: 'Le cabinet 2',
      text: 'Une seconde salle, claire et calme, pour vos soins.',
      alt: 'La seconde salle de soins : fauteuil dentaire gris, bureau et meubles blancs, sous une fenêtre',
      size: 'duo',
      img2: 'soins-1-b',
      alt2: 'Le fauteuil gris de la seconde salle de soins, la radio murale et la fenêtre sur les arbres',
    },
    {
      img: 'radio',
      title: 'La radio 3D',
      text: 'L’imagerie en trois dimensions, faite sur place.',
      alt: 'L’appareil de radiographie 3D du cabinet, avec une radio panoramique à l’écran',
      size: 'duo',
      img2: 'radio-b',
      alt2: 'Le Dr Delikan lance une radio depuis l’extérieur de la salle de radiologie',
    },
  ],
  fin: ['Venez le', 'découvrir.'],
}

export const ETAPES = [
  { n: '01', title: 'Prenez rendez-vous', text: 'En ligne sur Doctolib, à toute heure, ou par téléphone auprès du secrétariat.' },
  { n: '02', title: 'Premier bilan', text: 'Examen complet, radiographie si besoin et écoute de vos attentes.' },
  { n: '03', title: 'Un plan clair', text: 'Vous repartez avec un plan de traitement et un devis expliqués simplement.' },
]
