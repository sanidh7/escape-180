import { useEffect, useState } from 'react';

type StreakData = {
  streak: number;
  completedToday: boolean;
};

export function Streak() {
  const [data, setData] = useState<StreakData | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch('/api/escape/streak', {
          signal: controller.signal,
        });

        if (response.ok) {
          setData(await response.json());
        }
      } catch {
        // Keep the game available if streak loading fails.
      }
    }

    void load();
    return () => controller.abort();
  }, []);

  if (!data) return null;

  return (
    <section className="bg-gradient-to-br from-orange-950 to-zinc-950 border border-orange-900 rounded-xl p-5">

      <div className="flex items-center gap-4">
        <span className="text-5xl">🔥</span>

        <div>
          <p className="text-xs tracking-widest text-orange-400">
            CURRENT STREAK
          </p>

          <h2 className="text-3xl font-black text-orange-400">
            {data.streak} {data.streak === 1 ? 'DAY' : 'DAYS'}
          </h2>

          <p className="text-sm text-zinc-400">
            {data.completedToday
              ? 'Daily challenge completed!'
              : 'Escape today to continue your streak.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2 mt-5">
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} className="text-center">
            <div className={`aspect-square flex items-center justify-center rounded-lg border ${
              i < data.streak
                ? 'bg-orange-900 border-orange-600'
                : 'bg-zinc-900 border-zinc-800'
            }`}>
              {i < data.streak ? '🔥' : '🔒'}
            </div>
            <p className="text-xs text-zinc-500 mt-2">
              {i + 1}
            </p>
          </div>
        ))}
      </div>

    </section>
  );
}
