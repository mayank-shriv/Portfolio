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

const contactLink = document.querySelector('#contactBtn');
const audio = document.querySelector('#samsungAudio');
const playerStatus = document.querySelector('#playerStatus');

function playbackFailed(error) {
  playerStatus.textContent = error?.name === 'NotAllowedError'
    ? 'Playback blocked. Use the audio player above.'
    : 'Could not load the sound. Press Contact Me to retry.';
}

// The link handles navigation independently of audio loading or playback.
contactLink.addEventListener('click', async event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !audio.paused) return;
  playerStatus.textContent = 'Loading audio...';
  try {
    if (audio.error) audio.load();
    await audio.play();
  } catch (error) {
    if (error.name !== 'AbortError') playbackFailed(error);
  }
});

function updateAudioStatus() {
  playerStatus.textContent = audio.muted || audio.volume === 0 ? 'Audio is muted.' : '';
}

audio.addEventListener('playing', updateAudioStatus);
audio.addEventListener('volumechange', updateAudioStatus);
audio.addEventListener('pause', () => { playerStatus.textContent = ''; });
audio.addEventListener('error', () => playbackFailed(audio.error));
