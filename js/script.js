const toggle = document.querySelector('#navToggle');
const navbar = document.querySelector('#navbar');
const links = [...document.querySelectorAll('.nav-link')];
const sections = links.map(link => document.querySelector(link.hash));
const mobile = matchMedia('(max-width: 52rem)');

function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
}

toggle.hidden = false;
toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
mobile.addEventListener('change', () => setMenu(false));
document.addEventListener('click', event => {
  if (!navbar.contains(event.target) || event.target.closest('a')) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!navbar.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    toggle.focus();
  }
});

function updateNavigation() {
  const atEnd = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const marker = navbar.offsetHeight + 24;
  let current = 0;
  sections.forEach((section, i) => {
    if (atEnd || section.getBoundingClientRect().top <= marker) current = i;
  });
  if (links[current].hasAttribute('aria-current')) return;
  links.forEach(link => link.removeAttribute('aria-current'));
  links[current].setAttribute('aria-current', 'location');
}

window.addEventListener('scroll', updateNavigation, { passive: true });
window.addEventListener('resize', updateNavigation);
updateNavigation();

const button = document.querySelector('#contactBtn');
const audio = document.querySelector('#samsungAudio');
const statusText = document.querySelector('#audioStatus');
const playerStatus = document.querySelector('#playerStatus');
const audioLabel = button.querySelector('span');
const playLabel = audioLabel.textContent;
let openContactOnEnd = false;

function showAudioMessage(message) {
  statusText.textContent = message;
  playerStatus.textContent = message;
}

function playbackFailed(error) {
  openContactOnEnd = false;
  audioLabel.textContent = playLabel;
  showAudioMessage(error?.name === 'NotAllowedError'
    ? 'Playback blocked. Use the audio player in Contact.'
    : 'Could not load the sound. Press Contact Me to retry.');
}

button.hidden = false;
button.addEventListener('click', async () => {
  if (!audio.paused) {
    openContactOnEnd = false;
    audio.pause();
    audio.currentTime = 0;
    showAudioMessage('');
    return;
  }
  openContactOnEnd = true;
  showAudioMessage('Loading audio...');
  try {
    // Keep play() inside the click gesture for mobile browsers.
    if (audio.error) audio.load();
    await audio.play();
  } catch (error) {
    if (error.name !== 'AbortError') playbackFailed(error);
  }
});

audio.addEventListener('playing', () => {
  audioLabel.textContent = 'Stop audio';
  showAudioMessage(audio.muted || audio.volume === 0
    ? 'Audio is muted. Check the player in Contact.'
    : '');
});
audio.addEventListener('volumechange', () => {
  if (!audio.paused && !audio.muted && audio.volume > 0) showAudioMessage('');
});
audio.addEventListener('pause', () => {
  audioLabel.textContent = playLabel;
  if (!audio.ended) openContactOnEnd = false;
});
audio.addEventListener('ended', () => {
  audioLabel.textContent = playLabel;
  if (openContactOnEnd) document.querySelector('#contact').scrollIntoView();
  openContactOnEnd = false;
});
audio.addEventListener('error', () => playbackFailed(audio.error));
