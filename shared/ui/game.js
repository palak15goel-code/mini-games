import * as sound from '../services/sound.js';
export const $ = (id) => document.getElementById(id);
export function muteButton(button) {
  const show = () => (button.textContent = sound.muted ? 'Sound off' : 'Sound on');
  button.addEventListener('click', () => { sound.toggleMute(); show(); });
  show();
}
