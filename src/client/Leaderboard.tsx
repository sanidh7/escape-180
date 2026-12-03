import { useEffect, useState } from 'react';

type Player = {
  rank: number;
  username: string;
  elapsed: number;
  isCurrentUser: boolean;
};

type LeaderboardData = {
  date: string;
  totalPlayers: number;
  players: Player[];
};

export function Leaderboard() {
  const [data, setData] = useState<LeaderboardData | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch('/api/escape/leaderboard', {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error('Unable to load leaderboard.');
        }

        setData(await response.json());
      } catch {
        if (!controller.signal.aborted) {
          setError('Leaderboard temporarily unavailable.');
        }
      }
    }

    void load();
    return () => controller.abort();
  }, []);

  function formatTime(seconds: number) {
    return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  }

  return (
    <section className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-4">

      <div className="flex justify-between items-center">
        <h2 className="text-lg font-black tracking-wide">
          DAILY LEADERBOARD
        </h2>
        <span className="text-2xl">🏆</span>
      </div>

      {error && (
        <p className="text-red-400 text-sm">{error}</p>
      )}

      {!data && !error && (
        <p className="text-zinc-400 text-sm">
          Loading rankings...
        </p>
      )}

      {data && (
        <>
          <p className="text-xs text-zinc-500">
            {data.date} / {data.totalPlayers} completed
          </p>

          {data.players.length === 0 && (
            <p className="text-zinc-400 text-sm">
              No escapes yet. Be the first!
            </p>
          )}

          {data.players.map((player) => (
            <div
              key={player.rank}
              className={`flex items-center gap-3 rounded-lg p-3 ${
                player.isCurrentUser
                  ? 'bg-red-950 border border-red-800'
                  : 'bg-zinc-950'
              }`}
            >
              <span className="w-8 text-xl font-bold text-amber-400">
                {player.rank === 1 ? '🥇' :
                 player.rank === 2 ? '🥈' :
                 player.rank === 3 ? '🥉' :
                 player.rank}
              </span>

              <div className="flex-1 min-w-0">
                <p className="font-bold truncate">
                  u/{player.username}
                </p>

                {player.isCurrentUser && (
                  <p className="text-xs text-red-400">YOU</p>
                )}
              </div>

              <span className="font-mono font-bold text-green-400">
                {formatTime(player.elapsed)}
              </span>
            </div>
          ))}
        </>
      )}
    </section>
  );
}
