/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Web Audio API synthesizer for Adzan reminders and prayer time arrival alerts.
 * Generates an atmospheric, resonant Islamic chime and melodious adzan alert sequence
 * without depending on external MP3 files or failing network streams.
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Plays a resonant, melodious adzan chime sequence using Web Audio API synthesis.
 */
export function playAdzanReminderChime(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Frequencies representing traditional melodic pentatonic chime (Hz)
    // E.g. Root (F4 ~ 349.23), Fifth (C5 ~ 523.25), Octave (F5 ~ 698.46), High Fifth (C6 ~ 1046.50)
    const notes = [
      { freq: 349.23, time: 0.0, dur: 1.8, gain: 0.35 },
      { freq: 440.00, time: 0.45, dur: 1.6, gain: 0.3 },
      { freq: 523.25, time: 0.9, dur: 2.2, gain: 0.38 },
      { freq: 698.46, time: 1.6, dur: 2.8, gain: 0.42 },
      { freq: 1046.5, time: 2.4, dur: 3.5, gain: 0.3 },
    ];

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.75, now);
    masterGain.connect(ctx.destination);

    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      // Rich bell / chime timbre: sine wave with subtle triangle overtone
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note.freq, now + note.time);

      // Envelopes: soft attack, long resonant decay
      gainNode.gain.setValueAtTime(0.001, now + note.time);
      gainNode.gain.linearRampToValueAtTime(note.gain, now + note.time + 0.08);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + note.time + note.dur);

      osc.connect(gainNode);
      gainNode.connect(masterGain);

      osc.start(now + note.time);
      osc.stop(now + note.time + note.dur + 0.1);
    }
  } catch {
    // Audio autoplay policy or blocked context ignored gracefully
  }
}
