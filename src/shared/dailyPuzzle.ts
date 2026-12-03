export function createBookClue(digit: number, variant: number) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  const puzzles = [
    `Solve: (${digit * 3 + 6} ÷ 3) − 2`,

    `Find the missing number: ${digit + 12}, ${digit + 8}, ${digit + 4}, ?`,

    `Decode the letter ${alphabet.charAt(digit - 1)}. A = 1, B = 2, C = 3...`,

    `Twice a mystery number plus 5 equals ${digit * 2 + 5}. Find the number.`,

    `Count only the diamonds: ${Array.from(
      { length: digit },
      (_, i) => i % 2 === 0 ? '◆ ○ ▲' : '○ ◆ ■'
    ).join(' ')}`
  ];

  return puzzles[
    ((variant % puzzles.length) + puzzles.length) % puzzles.length
  ] ?? `Solve: (${digit * 3 + 6} ÷ 3) − 2`;
}

export function getDailyPuzzle(date = new Date()) {
  const day = Math.floor(date.getTime() / 86400000);
  const seed = (day * 137 + 53) % 729;

  const clock = (seed % 9) + 1;
  const book = (Math.floor(seed / 9) % 9) + 1;
  const stars = (Math.floor(seed / 81) % 9) + 1;

  return {
    date: date.toISOString().slice(0, 10),
    clock,
    book,
    stars,
    code: `${clock}${book}${stars}`,
    clues: {
      Clock: 'Read the hour shown on the clock.',
      Book: createBookClue(book, day),
      Painting: 'Count the stars in the painting.',
    },
  };
}
