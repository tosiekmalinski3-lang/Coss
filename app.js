// Zakładki
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    const panel = document.getElementById(tab.dataset.tab);
    if (panel) panel.classList.add('active');
  });
});

// Lightbox dla pojedynczego zdjęcia / filmu (data-photo) lub serii (data-photos)
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxTag = document.getElementById('lightboxTag');
const lightboxTitle = document.getElementById('lightboxTitle');
const lightboxDesc = document.getElementById('lightboxDesc');
const lightboxNav = document.getElementById('lightboxNav');
const prevPhotoBtn = document.getElementById('prevPhoto');
const nextPhotoBtn = document.getElementById('nextPhoto');
const photoCounter = document.getElementById('photoCounter');

// Tworzymy element <video> w locie obok <img>, jeśli jeszcze go nie ma w HTML-u
let lightboxVideo = document.getElementById('lightboxVideo');
if (!lightboxVideo && lightboxImg?.parentElement) {
  lightboxVideo = document.createElement('video');
  lightboxVideo.id = 'lightboxVideo';
  lightboxVideo.controls = true;
  lightboxVideo.playsInline = true;
  lightboxVideo.preload = 'metadata';
  lightboxVideo.style.display = 'none';
  lightboxVideo.style.maxWidth = '100%';
  lightboxVideo.style.maxHeight = '80vh';
  lightboxVideo.style.objectFit = 'contain';
  lightboxVideo.style.borderRadius = '10px';
  lightboxImg.parentElement.insertBefore(lightboxVideo, lightboxImg.nextSibling);
}

let currentPhotos = [];
let currentCaptions = [];
let currentIndex = 0;
let fallbackDesc = '';

function isVideoSrc(src) {
  return /\.(mp4|webm|mov)(\?.*)?$/i.test((src || '').trim());
}

function stopVideo() {
  if (!lightboxVideo) return;
  lightboxVideo.pause();
  lightboxVideo.removeAttribute('src');
  lightboxVideo.load();
}

function renderPhoto() {
  const src = currentPhotos[currentIndex] || '';
  const desc = currentCaptions[currentIndex] ?? fallbackDesc;

  photoCounter.textContent = `${currentIndex + 1} / ${currentPhotos.length}`;
  lightboxDesc.textContent = desc;

  if (isVideoSrc(src)) {
    if (lightboxImg) {
      lightboxImg.style.display = 'none';
      lightboxImg.removeAttribute('src');
    }
    if (lightboxVideo) {
      lightboxVideo.style.display = 'block';
      lightboxVideo.src = src;
      lightboxVideo.play().catch(() => {});
    }
  } else {
    stopVideo();
    if (lightboxVideo) lightboxVideo.style.display = 'none';
    if (lightboxImg) {
      lightboxImg.style.display = 'block';
      lightboxImg.src = src;
    }
  }
}

function closeLightbox() {
  stopVideo();
  if (lightboxVideo) lightboxVideo.style.display = 'none';
  if (lightboxImg) lightboxImg.style.display = '';
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
}

document.querySelectorAll('.tile-link').forEach(btn => {
  btn.addEventListener('click', () => {
    const list = (btn.dataset.photos || btn.dataset.photo || '')
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);
    if (!list.length) return;

    currentPhotos = list;
    currentCaptions = btn.dataset.captions
      ? btn.dataset.captions.split('|').map(s => s.trim())
      : [];
    currentIndex = 0;
    fallbackDesc = btn.dataset.desc || '';

    if (lightboxImg) lightboxImg.alt = btn.dataset.title || '';
    if (lightboxTag) lightboxTag.textContent = btn.dataset.tag || '';
    if (lightboxTitle) lightboxTitle.textContent = btn.dataset.title || '';

    const hasMultiple = currentPhotos.length > 1;
    if (lightboxNav) lightboxNav.hidden = !hasMultiple;
    renderPhoto();

    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
  });
});

prevPhotoBtn?.addEventListener('click', () => {
  currentIndex = (currentIndex - 1 + currentPhotos.length) % currentPhotos.length;
  renderPhoto();
});

nextPhotoBtn?.addEventListener('click', () => {
  currentIndex = (currentIndex + 1) % currentPhotos.length;
  renderPhoto();
});


const swipeTarget = lightboxImg?.parentElement || lightboxImg;
let touchStartX = 0;
let touchStartY = 0;

swipeTarget?.addEventListener('touchstart', e => {
  if (e.touches.length !== 1) return;
  touchStartX = e.touches[0].clientX;
  touchStartY = e.touches[0].clientY;
}, { passive: true });

swipeTarget?.addEventListener('touchend', e => {
  if (currentPhotos.length <= 1 || !e.changedTouches.length) return;
  const dx = e.changedTouches[0].clientX - touchStartX;
  const dy = e.changedTouches[0].clientY - touchStartY;

  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
    if (dx < 0) nextPhotoBtn?.click();
    else prevPhotoBtn?.click();
  }
}, { passive: true });

lightboxImg?.addEventListener('error', () => {
  if (!lightboxImg.getAttribute('src')) return;
  lightboxDesc.textContent = 'Nie znaleziono pliku w assets/ – sprawdź nazwę i rozszerzenie.';
});

lightboxVideo?.addEventListener('error', () => {
  if (!lightboxVideo.getAttribute('src')) return;
  lightboxDesc.textContent = 'Nie udało się wczytać filmu z assets/ – sprawdź nazwę i format (najlepiej MP4).';
});

document.getElementById('lightboxClose')?.addEventListener('click', closeLightbox);
lightbox?.addEventListener('click', e => {
  if (e.target === lightbox) closeLightbox();
});
document.addEventListener('keydown', e => {
  if (!lightbox?.classList.contains('open')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft' && currentPhotos.length > 1) prevPhotoBtn?.click();
  if (e.key === 'ArrowRight' && currentPhotos.length > 1) nextPhotoBtn?.click();
});

// Żarty + małe dopiski
const jokes = [
  { j: 'Pogrzeb - wdowa chowa swego męża. Grabarz pyta: - Ile lat miał mąż? - 98. - A pani ile ma? - 97. - To opłaca się pani wracać do domu?'},
  { j: 'Jak nazywa się pies bez łap? To nie ważne i tak nie przyjdzie.'},
  { j: 'Dzieci miały przynieść różne przedmioty związane z medycyną. Małgosia przyniosła skalpel, Tomek słuchawki i pani pyta się Jasia: - Jasiu co przyniosłeś? - aparat tlenowy - a skąd go wziąłeś? - od dziadka - a co na to dziadek - yyyyyyyyy...'},
  { j: 'Co się stanie jeśli odpadną ci ręce? Nie będziesz mógł ich podnieść...'},
  { j: '- Tato, znalazłem babcię! - Tyle razy Ci mówiłem durniu, żebyś nie kopał dołków w ogródku!'},
  { j: 'Dlaczego dzieci z Czarnobyla są mądre? Bo co dwie głowy to nie jedna.'},
  { j: 'Co zrobić żeby dzieci w afryce głodne nie chodziły? Poobcinać im nogi!'},
  { j: 'Jak arab załatwia sprawy? - Za jednym zamachem.'},
  { j: 'Jak nazywa się pociąg do zakopanego? - Nekrofilia.'},
  { j: 'Jak nazywa się dziecko w kwasie? - Rozpuszczony bachor.'},
  { j: 'Jaki jest ulubiony program kanibali? - Surowi rodzice'},
  { j: 'Co jest małe czerwone i puka w szybę? - Dziecko w piekarniku.'}
];

let lastIdx = -1;
const jokeText = document.getElementById('jokeText');
const jokeNote = document.getElementById('jokeNote');

document.getElementById('nextJoke')?.addEventListener('click', () => {
  let i;
  do { i = Math.floor(Math.random() * jokes.length); } while (i === lastIdx && jokes.length > 1);
  lastIdx = i;
  if (jokeText) jokeText.textContent = jokes[i].j;
  if (jokeNote) jokeNote.textContent = jokes[i].n || '';
});

document.getElementById('copyJoke')?.addEventListener('click', async () => {
  if (!jokeText) return;
  try { await navigator.clipboard.writeText(jokeText.textContent); } catch {}
});

// Lekki śnieg
const snow = document.getElementById('snow');
if (snow) {
  for (let i = 0; i < 22; i++) {
    const f = document.createElement('div');
    f.className = 'flake';
    f.textContent = '❄';
    f.style.left = Math.random() * 100 + '%';
    f.style.fontSize = (10 + Math.random() * 12) + 'px';
    f.style.animationDuration = (7 + Math.random() * 9) + 's';
    f.style.animationDelay = (-Math.random() * 10) + 's';
    snow.appendChild(f);
  }
}

// Licznik od 1. spotkania
const FIRST_MEETING = new Date('2026-09-26T16:00:00');

function updateMeetingCounter() {
  const el = document.getElementById('meeting-counter');
  if (!el) return;

  const now = new Date();
  let diff = Math.floor((now - FIRST_MEETING) / 1000);

  if (diff < 0) {
    el.textContent = 'jeszcze przed pierwszym spotkaniem';
    return;
  }

  const days = Math.floor(diff / 86400);
  diff %= 86400;
  const hours = Math.floor(diff / 3600);
  diff %= 3600;
  const minutes = Math.floor(diff / 60);
  const seconds = diff % 60;

  const pad = (n) => String(n).padStart(2, '0');
  el.textContent = `${days} dni, ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

updateMeetingCounter();
setInterval(updateMeetingCounter, 1000);
