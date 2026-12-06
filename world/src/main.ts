import './styles/base.css';
import { Store } from './engine/state';
import { Sound } from './engine/audio';
import { Router } from './engine/router';
import { setClockOverride } from './engine/time';
import { mountControls } from './ui/controls';

const store = new Store();
const sound = new Sound();
const root = document.getElementById('world')!;
const whisperEl = document.getElementById('whisper')!;
const announceEl = document.getElementById('announce')!;
const media = window.matchMedia('(prefers-reduced-motion: reduce)');

const t = new URLSearchParams(location.search).get('t');
if (t && !Number.isNaN(Date.parse(t))) setClockOverride(new Date(t));

const reducedMotion = () => {
  const p = store.get().prefs.reducedMotion;
  return p === 'on' || (p === 'system' && media.matches);
};
const effects = () => store.get().prefs.effects;

function applyPrefs(): void {
  const { prefs } = store.get();
  document.documentElement.classList.toggle('reduce-motion', reducedMotion());
  document.documentElement.classList.toggle('no-effects', !prefs.effects);
  sound.configure(prefs.sound, prefs.volume);
}
store.subscribe(applyPrefs);
media.addEventListener?.('change', applyPrefs);
applyPrefs();

let whisperTimer = 0;
const whisper = (text: string, ms = 4200) => {
  whisperEl.textContent = text;
  whisperEl.classList.add('on');
  clearTimeout(whisperTimer);
  whisperTimer = window.setTimeout(() => whisperEl.classList.remove('on'), ms);
};
const announce = (m: string) => {
  announceEl.textContent = '';
  requestAnimationFrame(() => (announceEl.textContent = m));
};

store.update((s) => {
  s.visits += 1;
  s.lastVisit = Date.now();
});

const router = new Router({ root, store, sound, reducedMotion, effects, announce, whisper });
mountControls({ store, sound, go: (p) => router.go(p), current: () => router.current });
router.start();

console.log(
  '%cyou are somewhere else.%c\nnothing here is tracked. there is no server to send it to.',
  'font: italic 16px Georgia, serif; color: #8B302B',
  'font: 12px Georgia, serif; color: #77776E',
);
