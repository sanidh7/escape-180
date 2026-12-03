# Escape 180

**One room. One mystery. Three minutes.**

Escape 180 is an interactive daily escape-room puzzle
game built natively for Reddit.

Developed for Reddit's Game of the Day Hackathon 2026.

## Features

- 180-second escape challenge
- Daily randomized puzzles
- Interactive room and hidden clues
- Daily competitive leaderboard
- Consecutive winning streaks
- Unlimited practice mode
- Animated room and sound effects
- Shareable victory results
- Server-side answer validation
- Eight ranked guesses per day
- Responsive mobile and desktop design

## How to Play

1. Select Enter the Room.
2. Inspect the clock, book and painting.
3. Solve the clues to discover the three-digit code.
4. Unlock the door within 180 seconds.
5. Compete for the fastest escape time.

Daily challenges reset at midnight UTC.
Closing the game does not pause the ranked timer.

## Technology Stack

- Reddit Devvit
- React
- TypeScript
- Tailwind CSS
- Hono
- Redis
- SVG
- Web Audio API
- Vite

## Installation

Install the app in an eligible Reddit community
through the Reddit Developer Platform.

Open the generated game post to begin playing.

## Local Development

Requires Node.js 24.18 or later.

    npm install
    npm run dev

## Validation

    npm run lint
    npm run test:types
    npm run build

## Data Usage

The game uses Reddit user IDs, usernames, daily
attempts, timestamps and completion scores for
gameplay, rankings and streak calculations.

Game records are stored using Devvit Redis.

## Developer

Sri Sanidh Maidam

GitHub: https://github.com/sanidh7

For bug reports and support, contact u/sanidh77.

## Acknowledgements

Built using Reddit's Devvit React starter template
with AI-assisted development.

An independent hackathon submission, not an
official Reddit game.
