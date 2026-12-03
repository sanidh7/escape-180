let audio: AudioContext | null = null;
let muted = false;

export function setMuted(value: boolean) {
  muted = value;
}

function tone(
  frequency: number,
  duration: number,
  delay = 0,
  type: OscillatorType = 'sine',
  volume = 0.08
) {
  if (muted) return;

  try {
    audio ??= new AudioContext();

    if (audio.state === 'suspended') {
      void audio.resume().catch(() => {});
    }

    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    const start = audio.currentTime + delay;

    oscillator.type = type;
    oscillator.frequency.value = frequency;

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(
      volume, start + 0.02
    );
    gain.gain.exponentialRampToValueAtTime(
      0.001, start + duration
    );

    oscillator.connect(gain);
    gain.connect(audio.destination);

    oscillator.start(start);
    oscillator.stop(start + duration);
  } catch {
    // Continue gameplay if audio is unavailable.
  }
}

export const sound = {
  inspect() {
    tone(440, 0.18);
    tone(660, 0.2, 0.08);
  },

  incorrect() {
    tone(150, 0.25, 0, 'triangle');
    tone(100, 0.3, 0.15, 'triangle');
  },

  unlock() {
    [261.63, 329.63, 392, 523.25].forEach(
      (frequency, i) => tone(frequency, 0.4, i * 0.13)
    );
  },

  tick() {
    tone(880, 0.08, 0, 'sine', 0.04);
  },

  timeout() {
    [330, 220, 110].forEach(
      (frequency, i) => tone(frequency, 0.5, i * 0.2)
    );
  },

  click() {
    tone(520, 0.07);
  }
};
