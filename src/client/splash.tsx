import './index.css';
import { requestExpandedMode } from '@devvit/web/client';
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';

export const Splash = () => {
  const [showRules, setShowRules] = useState(false);

  return (
    <main className="min-h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#20150e] via-[#09090b] to-black text-white px-5 py-6 gap-3">

      <p className="text-[10px] tracking-[0.35em] text-amber-400">
        DAILY MYSTERY
      </p>

      <div className="text-5xl">🚪</div>

      <h1 className="text-4xl font-black tracking-wider text-center">
        ESCAPE <span className="text-red-500">180</span>
      </h1>

      <div className="font-mono text-4xl font-bold text-red-500">
        03:00
      </div>

      <p className="text-xs text-zinc-400 text-center">
        One room. One mystery. Three minutes.
      </p>

      <div className="grid grid-cols-3 gap-2 w-full max-w-sm">
        {[
          ['⏱', '180s', 'Time limit'],
          ['🔑', '8', 'Guesses'],
          ['📅', 'Daily', 'New puzzle'],
        ].map(([icon, value, label]) => (
          <div
            key={label}
            className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-2 text-center"
          >
            <div>{icon}</div>
            <p className="font-bold text-sm">{value}</p>
            <p className="text-[10px] text-zinc-400">
              {label}
            </p>
          </div>
        ))}
      </div>

      <button
        className="w-full max-w-sm bg-red-700 hover:bg-red-600 rounded-xl py-3 font-black tracking-wide cursor-pointer"
        onClick={(e) =>
          requestExpandedMode(e.nativeEvent, 'game')
        }
      >
        ENTER THE ROOM
        <span className="block text-[10px] font-normal text-red-200">
          Open daily challenge
        </span>
      </button>

      <button
        onClick={() => setShowRules(!showRules)}
        aria-expanded={showRules}
        className="text-xs text-amber-400 underline underline-offset-4 cursor-pointer"
      >
        {showRules ? 'HIDE INSTRUCTIONS' : 'HOW TO PLAY'}
      </button>

      {showRules && (
        <section className="w-full max-w-sm rounded-xl border border-zinc-700 bg-zinc-900 p-4 text-xs text-zinc-300 space-y-2">

          <h2 className="font-bold text-amber-400">
            GAME INSTRUCTIONS
          </h2>

          <p>1. Inspect the clock, book and painting.</p>
          <p>2. Solve the clues to find the three-digit code.</p>
          <p>3. Unlock the door within 180 seconds.</p>
          <p>4. You have eight ranked guesses each day.</p>
          <p>5. Compete for the fastest escape time.</p>
          <p>6. Return daily to maintain your winning streak.</p>
          <p>7. Play unlimited practice rounds after your daily attempt.</p>

          <p className="text-amber-400">
            Your ranked timer starts when you enter.
            Closing the game does not pause it.
          </p>

          <p className="text-zinc-500">
            Daily challenges reset at midnight UTC.
          </p>

        </section>
      )}

      <p className="text-[9px] tracking-widest text-zinc-500">
        INSPECT · SOLVE · ESCAPE
      </p>

    </main>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
