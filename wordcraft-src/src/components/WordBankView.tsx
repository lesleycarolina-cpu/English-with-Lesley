import { useMemo, useState } from 'react';
import { Bookmark, CheckCircle2, Layers, RotateCw, Volume2, X } from 'lucide-react';
import { Difficulty, VocabWord } from '../types';
import { VOCAB_WORDS } from '../data/vocabularyData';
import { canSpeak, speakWord } from '../utils/sound';
import { formatDifficultyFr } from '../utils/storage';

interface WordBankViewProps {
  savedWordIds: string[];
  masteredWordIds: string[];
  onToggleSave: (wordId: string) => void;
  onToggleMastered: (wordId: string) => void;
}

export function WordBankView({
  savedWordIds,
  masteredWordIds,
  onToggleSave,
  onToggleMastered,
}: WordBankViewProps) {
  const [scope, setScope] = useState<'all' | 'saved' | 'mastered'>('all');
  const [level, setLevel] = useState<'all' | Difficulty>('all');
  const [flashcardOpen, setFlashcardOpen] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const filtered = useMemo(() => {
    return VOCAB_WORDS.filter((w) => {
      if (scope === 'saved' && !savedWordIds.includes(w.id)) return false;
      if (scope === 'mastered' && !masteredWordIds.includes(w.id)) return false;
      if (level !== 'all' && w.difficulty !== level) return false;
      return true;
    });
  }, [scope, level, savedWordIds, masteredWordIds]);

  const activeDeck: VocabWord[] = filtered.length > 0 ? filtered : VOCAB_WORDS;
  const activeCard = activeDeck[cardIndex % activeDeck.length];

  function openFlashcards() {
    setCardIndex(0);
    setFlipped(false);
    setFlashcardOpen(true);
  }

  return (
    <div className="animate-settle">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#DDD5D4] pb-8">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1D1A1A]">
            Lexique
          </h1>
          <p className="mt-2 max-w-xl text-[15px] text-[#443E3E]">
            Révisez adjectifs, verbes, expressions et faux amis avec leurs définitions en français. Écoutez la prononciation et révisez avec les cartes mémoire.
          </p>
        </div>

        <button
          type="button"
          onClick={openFlashcards}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1D1A1A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3A3434] transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto cursor-pointer"
        >
          <Layers className="h-4 w-4" aria-hidden="true" />
          Cartes mémoire ({activeDeck.length})
        </button>
      </div>

      {/* Filters */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex rounded-lg bg-[#F4F0EF] p-1 gap-1">
          {([
            { id: 'all', label: `Tous (${VOCAB_WORDS.length})` },
            { id: 'saved', label: `Sauvegardés (${savedWordIds.length})` },
            { id: 'mastered', label: `Maîtrisés (${masteredWordIds.length})` },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setScope(tab.id)}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                scope === tab.id
                  ? 'bg-[#FFC629] text-[#1D1A1A]'
                  : 'text-[#443E3E] hover:text-[#1D1A1A]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="inline-flex rounded-lg bg-[#F4F0EF] p-1 gap-0.5">
          {(['all', 'beginner', 'intermediate', 'advanced'] as const).map((lv) => (
            <button
              key={lv}
              type="button"
              onClick={() => setLevel(lv)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                level === lv
                  ? 'bg-[#FFC629] text-[#1D1A1A]'
                  : 'text-[#443E3E] hover:text-[#1D1A1A]'
              }`}
            >
              {lv === 'all' ? 'Tous' : formatDifficultyFr(lv)}
            </button>
          ))}
        </div>
      </div>

      {/* Flashcard Deck Overlay */}
      {flashcardOpen && activeCard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1D1A1A]/50 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-lg rounded-2xl border border-[#DDD5D4] bg-white p-6 sm:p-8 shadow-xl animate-settle">
            <div className="flex items-center justify-between gap-4 mb-5">
              <span className="font-mono text-xs tabular-nums text-[#443E3E]">
                Carte {(cardIndex % activeDeck.length) + 1} sur {activeDeck.length}
              </span>
              <button
                type="button"
                onClick={() => setFlashcardOpen(false)}
                aria-label="Fermer les cartes mémoire"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#443E3E] hover:bg-[#F4F0EF] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flashcard-perspective">
              <div
                onClick={() => setFlipped((f) => !f)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    setFlipped((f) => !f);
                  }
                }}
                className={`flashcard-inner relative h-64 w-full cursor-pointer ${
                  flipped ? 'flashcard-flipped' : ''
                }`}
              >
                {/* Front */}
                <div className="flashcard-face absolute inset-0 flex flex-col items-center justify-center rounded-xl border border-[#DDD5D4] bg-[#F4F0EF] p-8 text-center">
                  <span className="text-xs text-[#443E3E]">
                    {activeCard.partOfSpeech} <span aria-hidden="true">·</span>{' '}
                    {formatDifficultyFr(activeCard.difficulty)}
                  </span>
                  <div className="mt-3 font-display text-4xl font-semibold text-[#1D1A1A]">
                    {activeCard.word}
                  </div>
                  <div className="mt-2 font-mono text-xs text-[#443E3E]">
                    {activeCard.pronunciation}
                  </div>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-[#0A6C61]">
                    <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                    Touchez pour voir la définition
                  </span>
                </div>

                {/* Back */}
                <div className="flashcard-face flashcard-back absolute inset-0 flex flex-col justify-center rounded-xl border border-[#0A6C61]/30 bg-[#DDF6F3] p-8 text-left">
                  <div className="text-xs font-semibold text-[#07524A] mb-2">
                    {activeCard.word} · synonyme : {activeCard.synonym}
                  </div>
                  <p className="font-display text-xl font-medium leading-snug text-[#1D1A1A]">
                    {activeCard.definition}
                  </p>
                  <p className="mt-4 text-sm italic text-[#3A3434]">« {activeCard.example} »</p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {canSpeak() && (
                  <button
                    type="button"
                    onClick={() => speakWord(activeCard.word)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDD5D4] bg-white px-3 py-2 text-xs font-medium text-[#3A3434] hover:bg-[#F4F0EF] cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Écouter
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onToggleMastered(activeCard.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer ${
                    masteredWordIds.includes(activeCard.id)
                      ? 'border-[#1F6335] bg-[#1F6335]/10 text-[#173F23]'
                      : 'border-[#DDD5D4] bg-white text-[#3A3434] hover:bg-[#F4F0EF]'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {masteredWordIds.includes(activeCard.id) ? 'Maîtrisé' : 'Marquer maîtrisé'}
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFlipped(false);
                  setCardIndex((i) => (i + 1) % activeDeck.length);
                }}
                className="rounded-lg bg-[#1D1A1A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3A3434] cursor-pointer"
              >
                Carte suivante →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Word Grid */}
      {filtered.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-[#8A8181] bg-white p-12 text-center">
          <p className="text-sm text-[#443E3E]">
            {scope === 'saved'
              ? 'Aucun mot sauvegardé pour l’instant. Cliquez sur l’icône favori pendant les jeux ou ci-dessous.'
              : scope === 'mastered'
                ? 'Aucun mot marqué comme maîtrisé pour l’instant.'
                : 'Aucun mot ne correspond à ce niveau.'}
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => {
            const isSaved = savedWordIds.includes(item.id);
            const isMastered = masteredWordIds.includes(item.id);
            return (
              <div
                key={item.id}
                className="flex flex-col rounded-xl border border-[#DDD5D4] bg-white p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-[#1D1A1A]">
                      {item.word}
                    </h2>
                    <div className="mt-0.5 text-xs text-[#443E3E]">
                      <span className="font-mono">{item.pronunciation}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="italic">{item.partOfSpeech}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {canSpeak() && (
                      <button
                        type="button"
                        onClick={() => speakWord(item.word)}
                        aria-label={`Prononcer ${item.word}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#443E3E] hover:bg-[#F4F0EF] hover:text-[#1D1A1A] cursor-pointer"
                      >
                        <Volume2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onToggleSave(item.id)}
                      aria-label={isSaved ? `Retirer ${item.word}` : `Sauvegarder ${item.word}`}
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg cursor-pointer ${
                        isSaved
                          ? 'text-[#0A6C61] bg-[#DDF6F3]'
                          : 'text-[#443E3E] hover:bg-[#F4F0EF] hover:text-[#1D1A1A]'
                      }`}
                    >
                      <Bookmark
                        className="h-4 w-4"
                        fill={isSaved ? 'currentColor' : 'none'}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[#3A3434] flex-1">
                  {item.definition}
                </p>
                <p className="mt-2 text-xs italic text-[#443E3E]">« {item.example} »</p>

                <div className="mt-4 flex items-center justify-between border-t border-[#DDD5D4] pt-3 text-xs">
                  <span className="text-[#443E3E]">
                    {formatDifficultyFr(item.difficulty)} <span aria-hidden="true">·</span> {item.synonym}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleMastered(item.id)}
                    className={`inline-flex items-center gap-1 font-semibold cursor-pointer ${
                      isMastered
                        ? 'text-[#1F6335]'
                        : 'text-[#443E3E] hover:text-[#1D1A1A]'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {isMastered ? 'Maîtrisé' : 'Je connais'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
