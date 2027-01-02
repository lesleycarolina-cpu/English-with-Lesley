import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { Difficulty, GrammarRule, RuleCategory } from '../types';
import { GRAMMAR_RULES } from '../data/grammarData';
import { formatDifficultyFr } from '../utils/storage';

interface GrammarGuideViewProps {
  onPracticeRule: (rule: GrammarRule) => void;
}

const CATEGORIES: ('Toutes' | RuleCategory)[] = [
  'Toutes',
  'Temps',
  'Structure',
  'Accords',
  'Prépositions et articles',
  'Conditionnels',
  'Choix de mots',
];

export function GrammarGuideView({ onPracticeRule }: GrammarGuideViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'Toutes' | RuleCategory>('Toutes');
  const [level, setLevel] = useState<'all' | Difficulty>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GRAMMAR_RULES.filter((rule) => {
      if (category !== 'Toutes' && rule.category !== category) return false;
      if (level !== 'all' && rule.difficulty !== level) return false;
      if (!q) return true;
      return (
        rule.title.toLowerCase().includes(q) ||
        rule.summary.toLowerCase().includes(q) ||
        rule.formula.toLowerCase().includes(q) ||
        rule.tip.toLowerCase().includes(q)
      );
    });
  }, [query, category, level]);

  function gameLabel(id: GrammarRule['practiceGame']) {
    if (id === 'grammar-quiz') return 'Quiz à trous';
    if (id === 'sentence-builder') return 'Phrases en puzzle';
    return 'Détective grammaire';
  }

  return (
    <div className="animate-settle">
      <div className="border-b border-[#DDD5D4] pb-8">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1D1A1A]">
          Guide de grammaire
        </h1>
        <p className="mt-2 max-w-2xl text-[15px] text-[#443E3E]">
          Des fiches courtes en français avec exemples comparés et astuces anti-pièges pour les francophones. Lancez un entraînement ciblé en un clic.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6666]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher (ex. since, passif, make, ago)"
              className="w-full rounded-lg border border-[#DDD5D4] bg-white py-2 pl-10 pr-4 text-sm text-[#1D1A1A] placeholder:text-[#6E6666] focus:border-[#0A6C61] focus:outline-none"
            />
          </div>

          <div className="inline-flex rounded-lg bg-[#F4F0EF] p-1 gap-0.5 self-start">
            {(['all', 'beginner', 'intermediate', 'advanced'] as const).map((lv) => (
              <button
                key={lv}
                type="button"
                onClick={() => setLevel(lv)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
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

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                category === cat
                  ? 'bg-[#1D1A1A] text-white'
                  : 'bg-white border border-[#DDD5D4] text-[#443E3E] hover:text-[#1D1A1A]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-16 text-center text-sm text-[#443E3E]">
          Aucune règle ne correspond à ce filtre. Essayez d’effacer votre recherche.
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filtered.map((rule) => (
            <article
              key={rule.id}
              className="flex flex-col rounded-xl border border-[#DDD5D4] bg-white p-6"
            >
              <div className="flex items-center justify-between gap-3 text-xs text-[#443E3E]">
                <span>
                  {rule.category} <span aria-hidden="true">·</span>{' '}
                  {formatDifficultyFr(rule.difficulty)}
                </span>
                <span className="font-mono text-[11px] text-[#443E3E]">
                  {gameLabel(rule.practiceGame)}
                </span>
              </div>

              <h2 className="mt-2 font-display text-2xl font-semibold text-[#1D1A1A]">
                {rule.title}
              </h2>

              <div className="mt-3 rounded-lg bg-[#F4F0EF] px-3.5 py-2 font-mono text-xs text-[#3A3434]">
                {rule.formula}
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[#443E3E]">{rule.summary}</p>

              <div className="mt-4 mb-5 space-y-2 border-t border-[#DDD5D4] pt-4 text-sm">
                <div className="flex items-baseline gap-2.5">
                  <span className="text-xs font-semibold text-[#BF1B33] w-14 shrink-0">À éviter</span>
                  <span className="text-[#443E3E] line-through">{rule.incorrectExample}</span>
                </div>
                <div className="flex items-baseline gap-2.5">
                  <span className="text-xs font-semibold text-[#1F6335] w-14 shrink-0">Correct</span>
                  <span className="font-medium text-[#1D1A1A]">{rule.correctExample}</span>
                </div>
              </div>

              <div className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-[#DDD5D4] pt-4">
                <p className="text-xs text-[#443E3E] flex-1 min-w-[180px]">
                  <span className="font-semibold text-[#3A3434]">Astuce :</span> {rule.tip}
                </p>
                <button
                  type="button"
                  onClick={() => onPracticeRule(rule)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#DDF6F3] px-3.5 py-2 text-xs font-semibold text-[#07524A] hover:bg-[#B5EBE4] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  S’entraîner
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
