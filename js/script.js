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
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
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
const contactSection = document.querySelector('#contact');
const playLabel = button.textContent.trim();

button.hidden = false;
button.addEventListener('click', async () => {
  statusText.textContent = '';
  if (!audio.paused) {
    audio.pause();
    audio.currentTime = 0;
    return;
  }
  try {
    await audio.play();
  } catch (error) {
    if (error.name !== 'AbortError') {
      statusText.textContent = 'Audio unavailable. Opening contact information.';
      contactSection.scrollIntoView({ behavior: 'smooth' });
    }
  }
});
audio.addEventListener('play', () => { button.textContent = 'Stop audio'; });
audio.addEventListener('pause', () => { button.textContent = playLabel; });
audio.addEventListener('ended', () => {
  button.textContent = playLabel;
  contactSection.scrollIntoView({ behavior: 'smooth' });
});
audio.addEventListener('error', () => {
  button.textContent = playLabel;
  statusText.textContent = 'Audio unavailable. Opening contact information.';
  contactSection.scrollIntoView({ behavior: 'smooth' });
});
