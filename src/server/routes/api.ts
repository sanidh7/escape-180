import { Hono } from 'hono';
import { context, redis, reddit } from '@devvit/web/server';
import type {
  DecrementResponse,
  IncrementResponse,
  InitResponse,
} from '../../shared/api';

type ErrorResponse = {
  status: 'error';
  message: string;
};

export const api = new Hono();

api.get('/init', async (c) => {
  const { postId } = context;

  if (!postId) {
    console.error('API Init Error: postId not found in devvit context');
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'postId is required but missing from context',
      },
      400
    );
  }

  try {
    const [count, username] = await Promise.all([
      redis.get('count'),
      reddit.getCurrentUsername(),
    ]);

    return c.json<InitResponse>({
      type: 'init',
      postId: postId,
      count: count ? parseInt(count) : 0,
      username: username ?? 'anonymous',
    });
  } catch (error) {
    console.error(`API Init Error for post ${postId}:`, error);
    let errorMessage = 'Unknown error during initialization';
    if (error instanceof Error) {
      errorMessage = `Initialization failed: ${error.message}`;
    }
    return c.json<ErrorResponse>(
      { status: 'error', message: errorMessage },
      400
    );
  }
});

api.post('/increment', async (c) => {
  const { postId } = context;
  if (!postId) {
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'postId is required',
      },
      400
    );
  }

  const count = await redis.incrBy('count', 1);
  return c.json<IncrementResponse>({
    count,
    postId,
    type: 'increment',
  });
});

api.post('/decrement', async (c) => {
  const { postId } = context;
  if (!postId) {
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'postId is required',
      },
      400
    );
  }

  const count = await redis.incrBy('count', -1);
  return c.json<DecrementResponse>({
    count,
    postId,
    type: 'decrement',
  });
});

import {
  getDailyPuzzle,
  createBookClue
} from '../../shared/dailyPuzzle';

async function getSecureDailyPuzzle(date = new Date()) {
  const original = getDailyPuzzle(date);

  // Preserve existing challenges and scores.
  if (original.date <= '2026-12-03') {
    return original;
  }

  const key = 'escape:daily:puzzles';

  const randomDigit = () =>
    Math.floor(Math.random() * 9) + 1;

  const generatedCode =
    `${randomDigit()}${randomDigit()}${randomDigit()}`;

  await redis.hSetNX(
    key,
    original.date,
    generatedCode
  );

  const code = await redis.hGet(key, original.date);

  if (!code || !/^[1-9]{3}$/.test(code)) {
    throw new Error('Daily puzzle unavailable.');
  }

  const clock = Number(code.charAt(0));
  const book = Number(code.charAt(1));
  const stars = Number(code.charAt(2));

  const day = Math.floor(
    date.getTime() / 86400000
  );

  return {
    date: original.date,
    clock,
    book,
    stars,
    code,
    clues: {
      Clock: 'Read the hour shown on the clock.',
      Book: createBookClue(book, day),
      Painting: 'Count the stars in the painting.',
    },
  };
}

api.post('/escape/start', async (c) => {
  const { userId } = context;

  if (!userId) {
    return c.json({
      error: 'Sign in to play.'
    }, 401);
  }

  const now = Date.now();
  const puzzle = await getSecureDailyPuzzle(new Date(now));
  const key = `escape:starts:${puzzle.date}`;

  await redis.hSetNX(key, userId, String(now));

  const savedStart = await redis.hGet(key, userId);
  const startedAt = Number(savedStart);

  const previousScore = await redis.hGet(
    `escape:scores:${puzzle.date}`,
    userId
  );

  return c.json({
    date: puzzle.date,
    attemptsRemaining: Math.max(0, 8 - Number(
      await redis.get(
        `escape:attempts:${puzzle.date}:${userId}`
      ) ?? '0'
    )),
    clock: puzzle.clock,
    stars: puzzle.stars,
    clues: puzzle.clues,
    startedAt,
    deadline: startedAt + 180000,
    serverNow: Date.now(),
    previousScore: previousScore == null
      ? null
      : Number(previousScore),
  });
});

api.post('/escape/submit', async (c) => {
  const { userId } = context;

  if (!userId) {
    return c.json({
      error: 'Sign in to play.'
    }, 401);
  }

  const body = await c.req.json<{ code: string }>();

  if (
    typeof body.code !== 'string' ||
    !/^[0-9]{3}$/.test(body.code)
  ) {
    return c.json({
      error: 'Enter a valid three-digit code.'
    }, 400);
  }

  const now = Date.now();
  const puzzle = await getSecureDailyPuzzle(new Date(now));

  const scoreKey = `escape:scores:${puzzle.date}`;

  const existing = await redis.hGet(scoreKey, userId);

  if (existing != null) {
    return c.json({
      won: true,
      elapsed: Number(existing),
      alreadyCompleted: true,
    });
  }

  const savedStart = await redis.hGet(
    `escape:starts:${puzzle.date}`,
    userId
  );

  if (savedStart == null) {
    return c.json({
      error: 'Start the challenge first.'
    }, 400);
  }

  const elapsedMs = now - Number(savedStart);

  if (elapsedMs >= 180000 || elapsedMs < 0) {
    return c.json({
      won: false,
      expired: true,
      message: 'Time is up!'
    });
  }

  const attemptKey = `escape:attempts:${puzzle.date}:${userId}`;

  const attempts = await redis.incrBy(attemptKey, 1);
  const maxAttempts = 8;

  if (attempts > maxAttempts) {
    return c.json({
      won: false,
      attemptsRemaining: 0,
      message: 'Daily attempt limit reached.'
    });
  }

  if (body.code !== puzzle.code) {
    const remaining = maxAttempts - attempts;

    return c.json({
      won: false,
      attemptsRemaining: remaining,
      message: remaining > 0
        ? `Incorrect code. ${remaining} attempts remaining.`
        : 'No attempts remaining today.'
    });
  }

  const elapsed = Math.max(
    1,
    Math.ceil(elapsedMs / 1000)
  );

  await redis.hSetNX(
    scoreKey,
    userId,
    String(elapsed)
  );

  const savedScore = await redis.hGet(scoreKey, userId);

  return c.json({
    won: true,
    elapsed: Number(savedScore),
    message: 'You escaped!'
  });
});

api.get('/escape/leaderboard', async (c) => {
  const puzzle = getDailyPuzzle();
  const scores = await redis.hGetAll(
    `escape:scores:${puzzle.date}`
  );

  const ranked = Object.entries(scores)
    .map(([userId, value]) => ({
      userId,
      elapsed: Number(value),
    }))
    .filter((player) =>
      Number.isFinite(player.elapsed) &&
      player.elapsed > 0 &&
      player.elapsed <= 180
    )
    .sort((a, b) =>
      a.elapsed - b.elapsed ||
      a.userId.localeCompare(b.userId)
    );

  const players = await Promise.all(
    ranked.slice(0, 10).map(async (player, index) => {
      let username = 'Unknown player';

      try {
        const user = player.userId.startsWith('t2_')
          ? await reddit.getUserById(
              player.userId as `t2_${string}`
            )
          : undefined;
        username = user?.username ?? username;
      } catch {
        // Keep the leaderboard available if lookup fails.
      }

      return {
        rank: index + 1,
        username,
        elapsed: player.elapsed,
        isCurrentUser: player.userId === context.userId,
      };
    })
  );

  return c.json({
    date: puzzle.date,
    totalPlayers: ranked.length,
    players,
  });
});

api.get('/escape/streak', async (c) => {
  const { userId } = context;

  if (!userId) {
    return c.json({ error: 'Sign in to play.' }, 401);
  }

  const today = Math.floor(Date.now() / 86400000);

  async function completed(day: number, playerId: string) {
    const date = new Date(day * 86400000)
      .toISOString()
      .slice(0, 10);

    const score = await redis.hGet(
      `escape:scores:${date}`,
      playerId
    );

    return score != null;
  }

  const completedToday = await completed(today, userId);

  let streak = 0;
  let day = completedToday ? today : today - 1;

  while (streak < 365) {
    if (!(await completed(day, userId))) break;

    streak++;
    day--;
  }

  return c.json({
    streak,
    completedToday,
  });
});
