import { GameId, GameMeta } from '../types';

export const GAME_CATALOG: GameMeta[] = [
  {
    id: 'grammar-quiz',
    title: 'Quiz à trous',
    shortDesc: 'Complétez des phrases anglaises et recevez aussitôt une explication claire en français.',
    skillLabel: 'Règles & pièges clés',
    durationLabel: '6 phrases',
    imageUrl: './images/grammar_quiz.jpg',
    accentHex: '#2563EB',
    controlsHint: 'Cliquez sur une réponse ou appuyez sur 1–4. Entrée passe à la suite.',
    howToPlay: [
      'Lisez la phrase à trou et choisissez la forme grammaticale qui convient.',
      'Chaque bonne ou mauvaise réponse affiche une explication détaillée en français.',
      'Idéal pour maîtriser les pièges francophones : since/for, make/do, ago, faux amis.',
    ],
  },
  {
    id: 'vocab-match',
    title: 'Paires de mots',
    shortDesc: 'Associez les mots anglais à leurs définitions françaises sur une grille chronométrée.',
    skillLabel: 'Mémoire & rapidité',
    durationLabel: '6 à 8 paires',
    imageUrl: './images/vocab_match.jpg',
    accentHex: '#059669',
    controlsHint: 'Cliquez sur un mot anglais puis sur sa définition française.',
    howToPlay: [
      'Retrouvez toutes les paires mot anglais ↔ définition française le plus vite possible.',
      'Enchaînez les paires sans erreur pour activer le multiplicateur de série.',
      'Un chronomètre et un compteur de score récompensent précision et rapidité.',
    ],
  },
  {
    id: 'sentence-builder',
    title: 'Phrases en puzzle',
    shortDesc: 'Remettez les étiquettes dans le bon ordre pour former une phrase anglaise naturelle.',
    skillLabel: 'Syntaxe & ordre des mots',
    durationLabel: '6 défis',
    imageUrl: './images/sentence_builder.jpg',
    accentHex: '#1D4ED8',
    controlsHint: 'Cliquez sur les mots ou tapez 1–9. Entrée valide la phrase.',
    howToPlay: [
      'Lisez la consigne en français et assemblez les mots dans l’ordre exact.',
      'Méfiez-vous du mot intrus qui enfreint la règle grammaticale.',
      'Affichez le modèle de phrase ou placez le mot suivant en cas de doute.',
    ],
  },
  {
    id: 'grammar-detective',
    title: 'Détective grammaire',
    shortDesc: 'Repérez la faute cachée dans une phrase, puis choisissez la meilleure correction.',
    skillLabel: 'Repérage & correction',
    durationLabel: '6 enquêtes',
    imageUrl: './images/grammar_detective.jpg',
    accentHex: '#0F766E',
    controlsHint: 'Cliquez sur le segment fautif, puis sélectionnez la correction.',
    howToPlay: [
      'Chaque phrase est découpée en 4 segments : un seul contient une erreur.',
      'Cliquez sur le segment suspect pour débloquer les 3 corrections proposées.',
      'Réussissez du premier coup pour remporter le bonus de série.',
    ],
  },
  {
    id: 'context-match',
    title: 'Mot juste',
    shortDesc: 'Choisissez le mot ou l’expression idiomatique qui s’accorde le mieux au contexte.',
    skillLabel: 'Vocabulaire & nuance',
    durationLabel: '6 phrases',
    imageUrl: './images/context_match.jpg',
    accentHex: '#047857',
    controlsHint: 'Cliquez sur une option ou tapez 1–4. Sauvegardez vos mots favoris.',
    howToPlay: [
      'Utilisez le ton et le sens de la phrase pour trouver le mot exact.',
      'Activez l’indice 50/50 pour éliminer deux propositions.',
      'Écoutez la prononciation et ajoutez le mot à votre lexique.',
    ],
  },
  {
    id: 'speed-sort',
    title: 'Tri rapide',
    shortDesc: 'Classez chaque carte dans le bon bac grammatical, à votre rythme ou en 45 secondes.',
    skillLabel: 'Réflexes & tri',
    durationLabel: '8–9 cartes',
    imageUrl: './images/speed_sort.jpg',
    accentHex: '#D97706',
    controlsHint: 'Cliquez sur un bac ou utilisez les touches 1, 2, 3 (ou flèches).',
    howToPlay: [
      'Choisissez un thème : A ou An, Fewer ou Less, Nature des mots, Registre.',
      'Triez chaque carte et lisez l’astuce mémo en français.',
      'Activez le chrono 45s pour pimenter la partie (+15 XP).',
    ],
  },
];

export const QUICK_ROUND_META: GameMeta = {
  id: 'quick-round',
  title: 'Partie rapide',
  shortDesc: 'Un mix rythmé de 6 questions mêlant quiz à trous, enquête et vocabulaire.',
  skillLabel: 'Entraînement mixte',
  durationLabel: '6 questions',
  accentHex: '#2563EB',
  controlsHint: 'Les commandes s’adaptent automatiquement à chaque défi.',
  howToPlay: [
    'Enchaînez des phrases à trous, des corrections et des choix de vocabulaire.',
    'Obtenez +30 XP bonus à partir de 80 % de bonnes réponses.',
  ],
};

export function getGameMeta(id: GameId): GameMeta {
  if (id === 'quick-round') return QUICK_ROUND_META;
  return GAME_CATALOG.find((g) => g.id === id) ?? GAME_CATALOG[0];
}
