import Skill from '../models/Skill.js';
import User from '../models/User.js';

// Six offres par catégorie : chaque offre dispose de cinq suggestions de démo.
const groups = [
  { category: 'langues', email: 'sara@twiza.ma', city: 'Casablanca', offers: [
    ['Conversation en anglais autour d’un café', 'Pratiquez votre anglais dans une ambiance détendue. Nous travaillons la prononciation et les expressions du quotidien, à votre rythme.'],
    ['Préparer un entretien en anglais', 'Simulons un entretien professionnel : présentation, questions fréquentes et vocabulaire adapté à votre métier. Apportez votre CV.'],
    ['Français : prendre confiance à l’oral', 'Une séance de conversation pour mieux vous exprimer en français. Nous choisissons ensemble un sujet et corrigeons les difficultés rencontrées.'],
    ['Premiers pas en darija', 'Découvrez les expressions utiles pour vous présenter, faire vos courses et discuter au quotidien. Aucun niveau préalable nécessaire.'],
    ['Anglais pour voyager', 'Préparez votre prochain voyage avec des mises en situation : aéroport, hôtel, restaurant et demandes de renseignements.'],
    ['Relire un texte en français ensemble', 'Apportez un texte court. Nous revoyons ensemble sa structure, les tournures de phrases et les points de grammaire à améliorer.'],
  ] },
  { category: 'informatique', email: 'karim@twiza.ma', city: 'Rabat', offers: [
    ['Un ordinateur plus simple à utiliser', 'Prenez en main votre ordinateur : fichiers, dossiers, messagerie et navigation. Une séance pratique adaptée aux débutants.'],
    ['Créer votre première page web', 'Découvrez les bases de HTML et CSS en construisant une petite page de présentation. Venez avec votre ordinateur portable.'],
    ['Prendre en main Excel', 'Apprenez à organiser un tableau, utiliser des formules simples et créer un graphique à partir de vos propres exemples.'],
    ['Créer un CV clair avec Canva', 'Mettons en page votre CV ensemble : hiérarchie, typographie et export en PDF. Préparez le texte de vos expériences.'],
    ['Organiser et sauvegarder ses fichiers', 'Trions vos documents et préparons une méthode de sauvegarde adaptée à vos habitudes. Vous gardez la main sur vos fichiers.'],
    ['Découvrir les bases de Python', 'Variables, conditions et boucles : une initiation progressive avec de petits exercices concrets. Aucune expérience nécessaire.'],
  ] },
  { category: 'bricolage', email: 'omar@twiza.ma', city: 'Casablanca', offers: [
    ['Monter un petit meuble ensemble', 'Un coup de main pour assembler une étagère, une table ou une chaise. Précisez le modèle et les outils dont vous disposez.'],
    ['Fixer une étagère murale', 'Préparons ensemble la pose d’une petite étagère : mesures, choix des fixations et mise à niveau. Le matériel reste à votre charge.'],
    ['Rafraîchir un mur à la peinture', 'Apprenez les gestes de base : protection, préparation du support et application de la peinture sur une petite surface.'],
    ['Entretenir son vélo', 'Nettoyage, lubrification et vérifications courantes pour prendre soin de votre vélo. Décrivez votre besoin avant le rendez-vous.'],
    ['Réparer une poignée de meuble', 'Une poignée desserrée ou une charnière à ajuster ? Nous examinons le problème et réalisons ensemble une petite réparation.'],
    ['Découvrir les outils de bricolage', 'Apprenez à utiliser les outils manuels courants et à préparer un petit projet. Une initiation pratique pour gagner en autonomie.'],
  ] },
  { category: 'cuisine', email: 'salma@twiza.ma', city: 'Marrakech', offers: [
    ['Préparer un tajine de légumes', 'Partageons les étapes d’un tajine maison : choix des légumes, épices et cuisson. Nous convenons des ingrédients avant la séance.'],
    ['Les secrets d’un bon couscous', 'Découvrez la préparation de la semoule et des légumes. Un atelier convivial pour apprendre les gestes essentiels.'],
    ['Faire son pain maison', 'Pétrissage, temps de repos et façonnage : préparez votre premier pain avec des ingrédients simples.'],
    ['Msemen : apprendre le pliage', 'Entraînons-nous à préparer la pâte et à réaliser le pliage des msemen. Une séance pratique dans une ambiance familiale.'],
    ['Cuisiner pour la semaine', 'Organisons quelques préparations simples pour vos repas. Nous adaptons les recettes à vos goûts et aux ingrédients disponibles.'],
    ['Découvrir la pâtisserie marocaine', 'Apprenez une recette de petits gâteaux et les gestes de façonnage. Le choix de la recette se fait avant notre rencontre.'],
  ] },
  { category: 'musique', email: 'youssef@twiza.ma', city: 'Berrechid', offers: [
    ['Vos premiers accords à la guitare', 'Apprenez à accorder votre guitare, placer les doigts et enchaîner quelques accords simples. Apportez votre instrument.'],
    ['Comprendre le rythme en musique', 'Des exercices accessibles pour travailler la pulsation et les rythmes de base, avec ou sans instrument.'],
    ['Débuter au clavier', 'Repérez les notes et jouez une première mélodie au clavier. Nous avançons selon votre niveau et vos envies.'],
    ['Chanter avec plus d’aisance', 'Échauffement doux, respiration et travail d’une chanson de votre choix. Une séance pour le plaisir de chanter.'],
    ['Lire une partition simple', 'Découvrez la portée, les notes et les durées avec de courts exercices. Idéal pour commencer à déchiffrer une mélodie.'],
    ['Jouer une chanson ensemble', 'Choisissons un morceau accessible et travaillons son accompagnement. Précisez votre instrument et votre niveau dans le message.'],
  ] },
  { category: 'soutien scolaire', email: 'youssef@twiza.ma', city: 'Berrechid', offers: [
    ['Revoir les bases en mathématiques', 'Fractions, équations ou fonctions : reprenons une notion qui vous pose problème avec des exercices progressifs.'],
    ['Préparer un contrôle de physique', 'Apportez votre cours et vos exercices. Nous identifions les notions à revoir et travaillons la méthode de résolution.'],
    ['Construire un planning de révision', 'Organisons votre travail avant les examens avec un planning réaliste et des objectifs précis pour chaque séance.'],
    ['Améliorer une rédaction', 'Travaillons le plan, les arguments et les transitions de votre texte. L’objectif est de vous aider à écrire de façon autonome.'],
    ['Comprendre les bases de l’algorithmique', 'Apprenez à décomposer un problème et à écrire un algorithme simple à travers des exercices adaptés aux débutants.'],
    ['Préparer un exposé oral', 'Structurons votre présentation et entraînons-nous à la prise de parole. Apportez votre sujet et les consignes reçues.'],
  ] },
  { category: 'autre', email: 'salma@twiza.ma', city: 'Marrakech', offers: [
    ['Prendre soin de ses plantes', 'Apprenez à observer vos plantes et à organiser leur entretien. Apportez quelques photos de vos pots et de leur emplacement.'],
    ['Débuter la photographie au téléphone', 'Cadrage, lumière naturelle et composition : entraînons-nous à prendre de meilleures photos avec votre téléphone.'],
    ['Apprendre quelques points de couture', 'Une initiation à la couture à la main : enfiler une aiguille, recoudre un bouton et réaliser des points simples.'],
    ['Organiser un petit espace', 'Réfléchissons ensemble à une organisation pratique de votre bureau ou de vos rangements, avec ce que vous possédez déjà.'],
    ['Dessiner un carnet de voyage', 'Découvrez des exercices de croquis simples pour garder une trace de vos promenades. Un crayon et un carnet suffisent.'],
    ['Préparer une présentation visuelle', 'Clarifiez votre message et structurez quelques diapositives lisibles. Apportez votre contenu et le contexte de présentation.'],
  ] },
];

export const seedSkills = async () => {
  if (process.env.NODE_ENV === 'production') return 0;
  let created = 0;
  for (const group of groups) {
    const owner = await User.findOne({ email: group.email });
    if (!owner) continue;
    for (const [index, [title, description]] of group.offers.entries()) {
      const seedKey = `twiza-${group.category}-${index + 1}`;
      // $setOnInsert préserve les modifications faites sur une annonce déjà créée.
      const result = await Skill.updateOne({ seedKey }, { $setOnInsert: {
        seedKey, title, description, category: group.category, type: 'offer',
        city: group.city, owner: owner._id, status: 'active',
        createdAt: new Date(), updatedAt: new Date(),
      } }, { upsert: true, runValidators: true, timestamps: false });
      created += result.upsertedCount;
    }
  }
  // Quelques demandes complètent le catalogue, sans inventer d'avis ni de transactions.
  const requester = await User.findOne({ email: 'youssef@twiza.ma' });
  if (requester) {
    for (const [category, title, description] of [
      ['langues', 'Besoin de pratiquer mon anglais', 'Je prépare un entretien et cherche un membre pour pratiquer la conversation. Disponible en fin de journée.'],
      ['informatique', 'Un coup de main pour mon CV', 'Je souhaite mettre en page mon premier CV et apprendre à le modifier moi-même.'],
      ['bricolage', 'Aide pour monter une étagère', 'Je cherche une personne pour m’accompagner dans le montage d’une petite étagère. Je dispose du matériel.'],
      ['cuisine', 'Apprendre à cuisiner un tajine', 'J’aimerais apprendre une recette simple pour cuisiner plus souvent à la maison.'],
      ['musique', 'Je cherche une initiation à la guitare', 'Je possède une guitare et souhaite apprendre mes premiers accords avec un membre de la communauté.'],
      ['soutien scolaire', 'Revoir les équations ensemble', 'Je cherche de l’aide pour comprendre les équations et m’entraîner sur quelques exercices.'],
      ['autre', 'Conseils pour mes plantes', 'Mes plantes ont besoin d’attention et j’aimerais apprendre à mieux les entretenir.'],
    ]) {
      const seedKey = `twiza-demande-${category}`;
      const result = await Skill.updateOne({ seedKey }, { $setOnInsert: {
        seedKey, title, description, category, type: 'request', city: requester.city,
        owner: requester._id, status: 'active', createdAt: new Date(), updatedAt: new Date(),
      } }, { upsert: true, runValidators: true, timestamps: false });
      created += result.upsertedCount;
    }
  }
  console.log(`Seed : ${created} annonce(s) ajoutée(s)`);
  return created;
};
