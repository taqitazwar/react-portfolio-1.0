// Quiet electric piano loop and pool impacts. No audio context before a user gesture.
export function soundtrack() {
  let context, timer, beat = 0;
  const chords = [[50, 57, 60, 65, 69], [43, 55, 59, 65, 69], [48, 55, 59, 64, 67], [45, 55, 60, 64, 71]];

  function tone(hz, volume, duration, delay = 0) {
    if (!context || context.state !== 'running') return;
    const time = context.currentTime + delay;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.frequency.value = hz;
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    osc.connect(gain).connect(context.destination);
    osc.start(time);
    osc.stop(time + duration);
  }
  function play() {
    const chord = chords[Math.floor(beat / 8) % chords.length];
    const note = (midi, volume, length, delay) => tone(440 * 2 ** ((midi - 69) / 12), volume, length, delay);
    if (beat % 4 === 0) note(chord[0] - (beat % 8 ? 5 : 12), 0.079, 1.34);
    if ([0, 5].includes(beat % 8)) chord.slice(1).forEach((n, i) => note(n, 0.022, 2.4, i * 0.031));
    if (beat % 8 === 7) note(chord[beat % 3 + 2] + 12, 0.015, 1.4);
    beat++;
  }
  return {
    async toggle(on) {
      if (!on) {
        window.clearInterval(timer);
        await context?.suspend();
        return;
      }
      context ??= new AudioContext();
      await context.resume();
      play();
      timer = window.setInterval(play, 395);
    },
    impact(speed, pocket) {
      tone(pocket ? 140 : 924, Math.min(0.1, speed * 0.03), pocket ? 0.18 : 0.049);
      tone(pocket ? 79 : 631, 0.032, 0.065);
    },
    dispose() {
      window.clearInterval(timer);
      context?.close();
    }
  };
}
