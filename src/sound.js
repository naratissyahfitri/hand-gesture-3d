// Bunyi sintetis saat bentuk berganti (tanpa file audio). Tombol M untuk menyalakan.
let audio = null;
let on = false;

export function toggleSound() {
  audio ??= new AudioContext();
  audio.resume();
  on = !on;
  return on;
}

export function blip(index) {
  if (!on) return;
  const now = audio.currentTime;
  [1, 1.5].forEach((ratio, i) => {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    const f = 220 * 2 ** (index / 6) * ratio;
    osc.type = i ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(f, now);
    osc.frequency.exponentialRampToValueAtTime(f * 2, now + 0.18);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.connect(gain).connect(audio.destination);
    osc.start(now);
    osc.stop(now + 0.36);
  });
}
