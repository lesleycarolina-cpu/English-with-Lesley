import { ReactNode, useEffect, useState } from 'react';
import { Ladybird, Meadow } from './Ladybird';

// Lesley shares .../wordcraft/?until=<time in ms, base 36>. The games close at that time.
// This is a courtesy limit, not security: the site is public.
const raw = new URLSearchParams(window.location.search).get('until');
const until = raw ? parseInt(raw, 36) : NaN;

export function LessonPass({ children }: { children: ReactNode }) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (Number.isNaN(until)) return;
    const tick = () => setNow(Date.now());
    const id = window.setInterval(tick, 1000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, []);

  if (Number.isNaN(until)) return <>{children}</>;

  const left = until - now;
  if (left <= 0) {
    return (
      <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#4CCFC0] px-5 pb-36 pt-10 text-center text-[#1D1A1A]">
        <Ladybird className="relative z-10 -mb-3 w-28" />
        <div className="w-full max-w-lg rounded-xl bg-white px-6 py-9">
          <h1 className="font-display text-4xl leading-tight">Lesson over, see you next time!</h1>
          <p className="mt-3 text-base">Ask Lesley for a new link to keep playing.</p>
          <p className="mt-2 text-base italic text-[#BF1B33]">
            La leçon est terminée, à la prochaine ! Demandez un nouveau lien à Lesley pour continuer à jouer.
          </p>
        </div>
        <Meadow className="absolute inset-x-0 bottom-0 h-[110px] w-full" />
      </main>
    );
  }

  const minutes = Math.ceil(left / 60000);
  return (
    <>
      <p className="pointer-events-none fixed bottom-12 left-1/2 z-40 -translate-x-1/2 whitespace-nowrap rounded-full border border-white bg-[#1D1A1A] px-4 py-1.5 text-sm font-semibold text-white">
        Leçon avec Lesley · encore {minutes} min
      </p>
      {children}
    </>
  );
}
