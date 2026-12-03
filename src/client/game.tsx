import './index.css';
import { ShareResult } from './ShareResult';
import { sound, setMuted } from './sound';
import { useRef as useSoundRef } from 'react';
import { createBookClue } from '../shared/dailyPuzzle';
import { Streak } from './Streak';
import { Leaderboard } from './Leaderboard';
import { RoomScene } from './RoomScene';
import { StrictMode, useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';

type Challenge = {
  date: string;
  clock: number;
  stars: number;
  clues: Record<string, string>;
  startedAt: number;
  deadline: number;
  serverNow: number;
  previousScore: number | null;
};

export const App = () => {
  const [muted, setAudioMuted] = useState(false);
  const lastSound = useSoundRef('');
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [deadline, setDeadline] = useState(0);
  const [now, setNow] = useState(Date.now);
  const [code, setCode] = useState('');
  const [practiceCode, setPracticeCode] =
    useState<string | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [attemptsExhausted, setAttemptsExhausted] =
    useState(false);
  const [expired, setExpired] = useState(false);
  const [message, setMessage] = useState(
    'Inspect the room to discover the exit code.'
  );

  const [loadRequest, setLoadRequest] = useState(0);

  function retryStart() {
    setLoading(true);
    setError('');
    setLoadRequest((value) => value + 1);
  }

  useEffect(() => {
    const controller = new AbortController();

    fetch('/api/escape/start', {
      method: 'POST',
      signal: controller.signal,
    })
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Unable to start.');
        }

        if (controller.signal.aborted) return;

        const currentTime = Date.now();

        setChallenge(data);
        setNow(currentTime);
        setDeadline(
          currentTime + data.deadline - data.serverNow
        );
        setScore(data.previousScore);
        setAttemptsExhausted(data.attemptsRemaining === 0);
        setExpired(false);
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : 'Connection failed.'
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [loadRequest]);

  const won = score !== null;
  const time = won
    ? Math.max(0, 180 - score)
    : Math.max(0, Math.ceil((deadline - now) / 1000));

  const finished = won || expired || attemptsExhausted || time === 0;
  const clockDisplay = [
    String(Math.floor(time / 60)).padStart(2, '0'),
    String(time % 60).padStart(2, '0'),
  ].join(':');

  useEffect(() => {
    if (!challenge || finished) return;
    const timer = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(timer);
  }, [challenge, finished]);

  function startPractice() {
    if (!challenge) return;

    const randomDigit = () =>
      Math.floor(Math.random() * 9) + 1;

    const clock = randomDigit();
    const book = randomDigit();
    const stars = randomDigit();
    const currentTime = Date.now();

    setPracticeCode(`${clock}${book}${stars}`);
    setAttemptsExhausted(false);
    setChallenge({
      ...challenge,
      clock,
      stars,
      clues: {
        Clock: 'Observe the hour hand carefully.',
        Book: createBookClue(book, Math.floor(Math.random() * 5)),
        Painting: 'Count the stars in the painting.',
      },
    });

    setNow(currentTime);
    setDeadline(currentTime + 180000);
    setScore(null);
    setExpired(false);
    setCode('');
    setMessage('Inspect the room to discover the exit code.');
    document.getElementById('root')?.scrollTo(0, 0);
  }

  useEffect(() => {
    if (!challenge || loading || won) return;

    const key = `${deadline}:${time}`;

    if (lastSound.current === key) return;
    lastSound.current = key;

    if (time === 0) {
      sound.timeout();
    } else if (time <= 10) {
      sound.tick();
    }
  }, [challenge, loading, won, deadline, time, lastSound]);

  async function unlock() {
    if (finished || submitting || code.length !== 3) return;

    sound.click();

    if (practiceCode !== null) {
      if (Date.now() >= deadline) {
        setExpired(true);
        return;
      }

      if (code === practiceCode) {
        sound.unlock();
        setScore(Math.max(1,
          Math.ceil((Date.now() - deadline + 180000) / 1000)
        ));
      } else {
        sound.incorrect();
        setMessage('Incorrect code. Keep investigating.');
        setCode('');
      }
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch('/api/escape/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Submission failed.');
      }

      if (result.won) {
        sound.unlock();
        setScore(result.elapsed);
      } else {
        if (!result.expired) sound.incorrect();
        setMessage(result.message || 'Incorrect code.');
        setExpired(Boolean(result.expired));
        setAttemptsExhausted(result.attemptsRemaining === 0);
        setCode('');
      }
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Connection failed. Try again.');
    } finally {
      setSubmitting(false);
    }
  }

  function inspect(name: string) {
    if (challenge && !finished) sound.inspect();
    if (!challenge || finished) return;

    const positions: Record<string, string> = {
      Clock: 'First digit.',
      Book: 'Second digit.',
      Painting: 'Third digit.',
    };

    setMessage(
      `${challenge.clues[name]} ${positions[name]}`
    );
  }

  if (loading || error || !challenge) {
    return (
      <main className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center gap-5 p-6">
        <h1 className="text-3xl font-black">
          ESCAPE <span className="text-red-500">180</span>
        </h1>

        <p className="text-zinc-400 text-center">
          {error || 'Loading daily challenge...'}
        </p>

        {error && (
          <button
            onClick={() => retryStart()}
            className="bg-red-700 px-6 py-3 rounded-lg"
          >
            RETRY
          </button>
        )}
      </main>
    );
  }

  return (
    <main className="game-main min-h-screen bg-[#09090b] text-white">
      <div className="game-content max-w-2xl mx-auto space-y-4">
        <header className="game-header flex justify-between items-center gap-3">
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-black tracking-tight">
              ESCAPE <span className="text-red-500">180</span>
            </h1>
            <p className="text-[9px] sm:text-[10px] tracking-[0.2em] text-zinc-500">
              GET OUT BEFORE TIME RUNS OUT
            </p>
          </div>

          <div
            className={`game-timer shrink-0 ${time <= 30 && !finished ? 'game-timer--urgent' : ''}`}
            role="timer"
            aria-label={`Time remaining ${clockDisplay}`}
          >
            <span className="game-timer__label">TIME LEFT</span>
            <span className="game-timer__clock">{clockDisplay}</span>
          </div>
        </header>

        <div
          className="game-progress h-1.5 bg-zinc-800 rounded-full overflow-hidden"
          role="progressbar"
          aria-label="Time remaining"
          aria-valuemin={0}
          aria-valuemax={180}
          aria-valuenow={time}
        >
          <div
            className="h-full bg-red-600 transition-all"
            style={{ width: `${time / 180 * 100}%` }}
          />
        </div>

        <p className="text-xs tracking-widest text-zinc-400">
          {practiceCode !== null ? 'PRACTICE MODE' : `DAILY CHALLENGE / ${challenge.date}`}
        </p>

        <div className="flex justify-end">
          <button
            aria-pressed={!muted}
            onClick={() => {
              const next = !muted;
              setAudioMuted(next);
              setMuted(next);
              if (!next) sound.click();
            }}
            className="border border-zinc-700 rounded-lg px-3 py-2 text-xs font-bold text-zinc-300 hover:bg-zinc-800"
          >
            {muted ? '🔇 SOUND OFF' : '🔊 SOUND ON'}
          </button>
        </div>

        <RoomScene
          won={won}
          clock={challenge.clock}
          stars={challenge.stars}
          onInspect={inspect}
        />

        {!finished && (
          <>
            <div className="grid grid-cols-3 gap-2">
              {['Clock', 'Book', 'Painting'].map((name) => (
                <button
                  key={name}
                  onClick={() => inspect(name)}
                  className="room-inspect-button bg-zinc-900 border border-zinc-700 rounded-lg p-3 hover:bg-zinc-800"
                >
                  <span className="block text-[11px] font-bold tracking-[0.12em] text-amber-100">
                    {name}
                  </span>
                  <span className="mt-1 block text-[9px] tracking-[0.18em] text-zinc-500">
                    INSPECT
                  </span>
                </button>
              ))}
            </div>

            <div className="game-log bg-zinc-900 border border-zinc-700 rounded-lg p-4">
              <p className="text-xs text-zinc-500 mb-2">
                INVESTIGATION LOG
              </p>
              <p className="text-sm">{message}</p>
            </div>

            <div className="flex gap-3">
              <input
                type="text"
                inputMode="numeric"
                maxLength={3}
                value={code}
                onChange={(e) =>
                  setCode(e.target.value.replace(/[^0-9]/g, ''))
                }
                placeholder="000"
                aria-label="Exit code"
                className="w-1/2 bg-zinc-900 border border-zinc-700 rounded-lg p-3 text-center font-mono text-2xl"
              />

              <button
                onClick={() => void unlock()}
                disabled={code.length !== 3 || submitting}
                className="flex-1 bg-red-700 hover:bg-red-600 disabled:opacity-40 rounded-lg font-bold"
              >
                {submitting ? 'CHECKING...' : 'UNLOCK'}
              </button>
            </div>
          </>
        )}

        {finished && practiceCode === null && <Streak />}

        {finished && practiceCode === null && <Leaderboard />}

        {won && score !== null && practiceCode === null && (
          <ShareResult
            score={score}
            date={challenge.date}
          />
        )}

        {finished && (
          <section className="text-center space-y-4 py-6">

            <div className="text-5xl">
              {won ? '🏆' : '⏳'}
            </div>

            <h2 className="text-3xl font-black">
              {won ? 'YOU ESCAPED!' : attemptsExhausted ? 'OUT OF ATTEMPTS' : 'TIME IS UP'}
            </h2>

            <p className="text-zinc-400">
              {won
                ? `Escaped in ${score} seconds!`
                : 'The room remains locked.'}
            </p>

            {won && (
              <p className="text-green-400 text-sm">
                {practiceCode !== null ? 'Practice completed!' : 'Your daily score has been saved.'}
              </p>
            )}

            <p className="text-zinc-500 text-sm">
              {practiceCode !== null ? 'Practice scores do not affect rankings.' : 'Come back tomorrow for a new challenge.'}
            </p>

            <button
              onClick={startPractice}
              className="w-full bg-red-700 hover:bg-red-600 rounded-lg py-3 font-bold"
            >
              {practiceCode !== null
                ? 'PRACTICE AGAIN'
                : 'PLAY PRACTICE MODE'}
            </button>

            {practiceCode !== null && (
              <button
                onClick={() => {
                  setPracticeCode(null);
                  setCode('');
                  setMessage('Inspect the room.');
                  retryStart();
                }}
                className="w-full border border-zinc-700 rounded-lg py-3"
              >
                RETURN TO DAILY CHALLENGE
              </button>
            )}

          </section>
        )}

      </div>
    </main>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
