import './styles/base.css';
import { Store } from './engine/state';
import { bindPlatform } from './world/bench';
import { Sound } from './engine/audio';
import { Router } from './engine/router';
import { Tabs } from './engine/tabs';
import { mountDebug } from './ui/debug';
import { mountBrowserLife } from './ui/browser';
import { LAYERS } from './engine/music';
import { setClockOverride } from './engine/time';
import { mountControls } from './ui/controls';

const store = new Store();
bindPlatform(store);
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

const tabs = new Tabs();
// A page shown inside another page (the old computer's browser) is not a separate room.
if (window.top === window) tabs.start();
const browser = mountBrowserLife({ store, tabs, whisper });
let stopLayer: () => void = () => {};
const router = new Router({
  root,
  store,
  sound,
  reducedMotion,
  effects,
  announce,
  whisper,
  tabs,
  onEnter: (place, variants) => {
    browser.enter(place);
    sound.motif(place);
    // Five places each play one layer of the same piece, in time across tabs.
    stopLayer();
    const layer = LAYERS.find((l) => l.id === place);
    stopLayer = layer ? sound.layer('place', layer.id) : () => {};
    if (layer && sound.on) announce(`music: ${layer.name}, ${layer.text}.`);
    debug?.update(place, variants);
  },
});
const debug = mountDebug({ store, tabs, router });
// A telephone dialled in another tab of this site rings here.
const ringing = document.createElement('div');
ringing.className = 'ringing';
ringing.setAttribute('role', 'status');
ringing.hidden = true;
let ringTimer = 0;
let stopRing: () => void = () => {};
tabs.on('phone:ring', (d) => {
  if (router.current === 'telephone') return;
  ringing.replaceChildren(
    document.createTextNode('a telephone is ringing in another room. '),
    Object.assign(document.createElement('a'), {
      href: `/telephone?answer=${Number(d.at) || 0}`,
      textContent: 'answer it',
    }),
  );
  ringing.hidden = false;
  stopRing();
  stopRing = sound.tone('ring');
  clearTimeout(ringTimer);
  ringTimer = window.setTimeout(() => {
    ringing.hidden = true;
    stopRing();
  }, 20000);
});
ringing.addEventListener('click', () => {
  ringing.hidden = true;
  stopRing();
});
document.body.append(ringing);

mountControls({ store, sound, go: (p) => router.go(p), current: () => router.current });
router.start();

console.log(
  '%cyou are somewhere else.%c\nnothing here is tracked. there is no server to send it to.',
  'font: italic 16px Georgia, serif; color: #8B302B',
  'font: 12px Georgia, serif; color: #77776E',
);
