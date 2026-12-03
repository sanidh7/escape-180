import { useState } from 'react';

type ShareProps = {
  score: number;
  date: string;
};

export function ShareResult({ score, date }: ShareProps) {
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState(false);

  const minutes = String(Math.floor(score / 60))
    .padStart(2, '0');

  const seconds = String(score % 60)
    .padStart(2, '0');

  const filled = Math.min(10, Math.ceil(score / 180 * 10));

  const progress =
    '🟩'.repeat(filled) +
    '⬛'.repeat(10 - filled);

  const result = [
    `🚪 ESCAPE 180 | ${date}`,
    `🏆 Escaped in ${minutes}:${seconds} / 03:00`,
    progress,
    'Can you escape faster?'
  ].join('\n');

  async function copyResult() {
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
    } catch {
      setManual(true);
    }
  }

  return (
    <section className="rounded-xl border border-zinc-700 bg-zinc-950 p-5 space-y-4">

      <p className="text-xs tracking-widest text-amber-400">
        SHARE YOUR VICTORY
      </p>

      <pre className="whitespace-pre-wrap text-sm text-zinc-300 leading-relaxed text-center">
        {result}
      </pre>

      <button
        onClick={() => void copyResult()}
        className="w-full rounded-lg bg-red-700 hover:bg-red-600 py-3 font-bold"
      >
        {copied ? '✓ RESULT COPIED' : 'COPY RESULT'}
      </button>

      {manual && (
        <textarea
          readOnly
          value={result}
          onFocus={(e) => e.target.select()}
          aria-label="Copy your result manually"
          className="w-full min-h-32 rounded-lg bg-zinc-900 p-3 text-sm"
        />
      )}

    </section>
  );
}
