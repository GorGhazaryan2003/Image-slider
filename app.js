const slides = document.querySelectorAll('.slide');
const dotsContainer = document.getElementById('dots');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const autoplayBtn = document.getElementById('autoplayBtn');
const autoplayLabel = document.getElementById('autoplayLabel');
const playIcon = document.getElementById('playIcon');
const currentSlideEl = document.getElementById('currentSlide');
const progressFill = document.getElementById('progressFill');

const TOTAL = slides.length;
const AUTOPLAY_DURATION = 4000;
const PROGRESS_INTERVAL = 50;

let current = 0;
let isPlaying = true;
let autoplayTimer = null;
let progressTimer = null;
let progressValue = 0;

const pauseIcon = `<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>`;
const playIconSVG = `<polygon points="5 3 19 12 5 21 5 3"/>`;

slides.forEach((_, i) => {
  const dot = document.createElement('button');
  dot.className = 'dot' + (i === 0 ? ' active' : '');
  dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
  dot.addEventListener('click', () => goTo(i));
  dotsContainer.appendChild(dot);
});

function getDots() {
  return dotsContainer.querySelectorAll('.dot');
}

function updateDots() {
  getDots().forEach((d, i) => d.classList.toggle('active', i === current));
}

function updateCounter() {
  currentSlideEl.textContent = current + 1;
}

function startProgress() {
  progressValue = 0;
  progressFill.style.width = '0%';
  clearInterval(progressTimer);
  progressTimer = setInterval(() => {
    progressValue += (PROGRESS_INTERVAL / AUTOPLAY_DURATION) * 100;
    if (progressValue >= 100) progressValue = 100;
    progressFill.style.width = progressValue + '%';
  }, PROGRESS_INTERVAL);
}

function stopProgress() {
  clearInterval(progressTimer);
  progressFill.style.width = '0%';
  progressValue = 0;
}

function goTo(index, direction) {
  if (index === current) return;

  const prevSlide = slides[current];
  prevSlide.classList.remove('active');
  prevSlide.classList.add('exit-left');

  setTimeout(() => {
    prevSlide.classList.remove('exit-left');
  }, 650);

  current = (index + TOTAL) % TOTAL;
  slides[current].classList.add('active');

  updateDots();
  updateCounter();

  if (isPlaying) {
    clearTimeout(autoplayTimer);
    startProgress();
    autoplayTimer = setTimeout(() => goTo(current + 1), AUTOPLAY_DURATION);
  }
}

function startAutoplay() {
  clearTimeout(autoplayTimer);
  startProgress();
  autoplayTimer = setTimeout(function tick() {
    goTo(current + 1);
    autoplayTimer = setTimeout(tick, AUTOPLAY_DURATION);
  }, AUTOPLAY_DURATION);
}

function stopAutoplay() {
  clearTimeout(autoplayTimer);
  stopProgress();
}

function toggleAutoplay() {
  isPlaying = !isPlaying;
  if (isPlaying) {
    startAutoplay();
    autoplayBtn.classList.add('active');
    autoplayLabel.textContent = 'Pause';
    playIcon.innerHTML = pauseIcon;
  } else {
    stopAutoplay();
    autoplayBtn.classList.remove('active');
    autoplayLabel.textContent = 'Play';
    playIcon.innerHTML = playIconSVG;
  }
}

prevBtn.addEventListener('click', () => {
  goTo(current - 1);
  if (isPlaying) {
    stopAutoplay();
    startAutoplay();
  }
});

nextBtn.addEventListener('click', () => {
  goTo(current + 1);
  if (isPlaying) {
    stopAutoplay();
    startAutoplay();
  }
});

autoplayBtn.addEventListener('click', toggleAutoplay);

let touchStartX = 0;
const sliderEl = document.getElementById('slider');

sliderEl.addEventListener('touchstart', e => {
  touchStartX = e.touches[0].clientX;
}, { passive: true });

sliderEl.addEventListener('touchend', e => {
  const diff = touchStartX - e.changedTouches[0].clientX;
  if (Math.abs(diff) > 40) {
    diff > 0 ? goTo(current + 1) : goTo(current - 1);
    if (isPlaying) { stopAutoplay(); startAutoplay(); }
  }
}, { passive: true });

document.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') prevBtn.click();
  if (e.key === 'ArrowRight') nextBtn.click();
  if (e.key === ' ') { e.preventDefault(); autoplayBtn.click(); }
});

startAutoplay();