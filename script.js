'use strict';

const $ = (sel) => document.querySelector(sel);

/* ---------- Ảnh mặc định ---------- */
const AVATAR_SVG =
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
       <defs>
         <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
           <stop offset="0" stop-color="#f9a8d4"/>
           <stop offset="1" stop-color="#818cf8"/>
         </linearGradient>
       </defs>
       <rect width="100" height="100" fill="url(#g)"/>
       <text x="50" y="64" font-family="sans-serif" font-size="42" font-weight="700" text-anchor="middle" fill="#fff">A</text>
     </svg>`
  );

const PRESETS = [
  {
    id: 'sakura',
    name: 'Anh đào',
    bg: 'radial-gradient(circle at 20% 15%, rgba(255,182,213,.85), transparent 45%), radial-gradient(circle at 80% 20%, rgba(196,132,252,.7), transparent 50%), radial-gradient(circle at 50% 85%, rgba(244,114,182,.5), transparent 55%), linear-gradient(160deg, #2b0f2e, #521b4a 45%, #1b0b2e)',
  },
  {
    id: 'sunset',
    name: 'Hoàng hôn',
    bg: 'radial-gradient(circle at 25% 20%, rgba(255,170,120,.8), transparent 50%), radial-gradient(circle at 75% 30%, rgba(255,94,160,.6), transparent 55%), linear-gradient(160deg, #2a1030, #7a2b4a 50%, #1c0e2c)',
  },
  {
    id: 'ocean',
    name: 'Biển đêm',
    bg: 'radial-gradient(circle at 30% 10%, rgba(110,231,255,.5), transparent 45%), radial-gradient(circle at 70% 80%, rgba(45,110,255,.35), transparent 55%), linear-gradient(170deg, #04182e, #0a2a4a 55%, #02101f)',
  },
  {
    id: 'galaxy',
    name: 'Galaxy',
    bg: 'radial-gradient(1px 1px at 20% 30%, #fff, transparent), radial-gradient(1px 1px at 60% 15%, #fff, transparent), radial-gradient(1.5px 1.5px at 80% 60%, #fff, transparent), radial-gradient(1px 1px at 40% 80%, #fff, transparent), radial-gradient(circle at 65% 35%, rgba(168,85,247,.55), transparent 45%), radial-gradient(circle at 25% 70%, rgba(59,130,246,.45), transparent 50%), linear-gradient(160deg, #0b0416, #1b0b33 50%, #05020c)',
  },
  {
    id: 'forest',
    name: 'Rừng xanh',
    bg: 'radial-gradient(circle at 25% 15%, rgba(134,239,172,.5), transparent 50%), radial-gradient(circle at 75% 75%, rgba(16,185,129,.4), transparent 55%), linear-gradient(165deg, #08170f, #0f3324 55%, #04100a)',
  },
  {
    id: 'dream',
    name: 'Tím mộng',
    bg: 'radial-gradient(circle at 30% 20%, rgba(192,132,252,.7), transparent 50%), radial-gradient(circle at 70% 80%, rgba(99,102,241,.5), transparent 55%), linear-gradient(160deg, #1a0b2e, #3b1a5e 55%, #0e0518)',
  },
];

const DEFAULT_BG = { type: 'preset', id: 'sakura' };
const DEFAULT_SONG = { title: 'Sakura Memories', src: '' };

/* ---------- Phần tử ---------- */
const bgLayer = $('#bgLayer');
const avatar = $('#avatar');
const avatarWrap = $('#avatarWrap');
const bgThumbs = $('#bgThumbs');
const bgInput = $('#bgInput');
const avatarInput = $('#avatarInput');
const avatarPick = $('#avatarPick');
const panel = $('#panel');
const gearBtn = $('#gearBtn');
const toast = $('#toast');
const progressFill = $('#progressFill');
const progressBar = $('#progressBar');
const timeNow = $('#timeNow');
const timeTotal = $('#timeTotal');
const playBtn = $('#playBtn');
const songName = $('#songName');
const audio = $('#audio');
const miniSub = $('#miniSub');
const playerEl = $('#player');
const spotifyWrap = $('#spotifyWrap');
const spotifyFrame = $('#spotifyFrame');

/* ---------- Trạng thái ---------- */
const STORAGE_KEY = 'arl-bio-v1';

function defaultState() {
  return {
    bg: { ...DEFAULT_BG },
    avatar: null,
    song: { ...DEFAULT_SONG },
    status: 'đang code gì đó…',
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const saved = JSON.parse(raw);
    return {
      bg: saved && saved.bg ? saved.bg : { ...DEFAULT_BG },
      avatar: saved && saved.avatar ? saved.avatar : null,
      song:
        saved && saved.song
          ? { title: saved.song.title || DEFAULT_SONG.title, src: saved.song.src || '' }
          : { ...DEFAULT_SONG },
      status: saved && typeof saved.status === 'string' ? saved.status : 'đang code gì đó…',
    };
  } catch {
    return defaultState();
  }
}

let state = loadState();

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    showToast('Bộ nhớ trình duyệt đã đầy, ảnh chưa được lưu lại');
  }
}

/* ---------- Toast ---------- */
let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

/* ---------- Áp dụng trạng thái ---------- */
function applyBackground() {
  if (state.bg.type === 'image') {
    bgLayer.style.background = `url("${state.bg.data}") center / cover no-repeat`;
  } else {
    const preset = PRESETS.find((p) => p.id === state.bg.id) || PRESETS[0];
    bgLayer.style.background = preset.bg;
  }
  renderThumbs();
}

function applyAvatar() {
  avatar.src = state.avatar || AVATAR_SVG;
}

function renderThumbs() {
  bgThumbs.innerHTML = '';
  PRESETS.forEach((preset) => {
    const thumb = document.createElement('button');
    thumb.type = 'button';
    const active = state.bg.type === 'preset' && state.bg.id === preset.id;
    thumb.className = 'thumb' + (active ? ' active' : '');
    thumb.style.background = preset.bg;
    thumb.title = preset.name;
    thumb.setAttribute('aria-label', `Nền ${preset.name}`);
    thumb.setAttribute('aria-pressed', String(active));
    thumb.addEventListener('click', () => {
      state.bg = { type: 'preset', id: preset.id };
      applyBackground();
      persist();
      showToast(`Nền: ${preset.name}`);
    });
    bgThumbs.appendChild(thumb);
  });
}

/* ---------- Xử lý ảnh ---------- */
function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

async function compressImage(file, { maxSize = 1600, quality = 0.82, keepPng = false } = {}) {
  const dataUrl = await readFileAsDataURL(file);
  const img = await loadImage(dataUrl);
  const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const usePng = keepPng && file.type === 'image/png';
  if (!usePng) {
    ctx.fillStyle = '#140a20';
    ctx.fillRect(0, 0, width, height);
  }
  ctx.drawImage(img, 0, 0, width, height);
  return usePng ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', quality);
}

const MAX_FILE_MB = 15;

function checkFile(file) {
  if (!file) return false;
  if (!file.type.startsWith('image/')) {
    showToast('Chỉ nhận file ảnh (png, jpg, webp…) thôi nhé');
    return false;
  }
  if (file.size > MAX_FILE_MB * 1024 * 1024) {
    showToast(`Ảnh hơi nặng (tối đa ${MAX_FILE_MB}MB)`);
    return false;
  }
  return true;
}

async function setBackgroundFromFile(file) {
  if (!checkFile(file)) return;
  try {
    const data = await compressImage(file, { maxSize: 1600, quality: 0.82 });
    state.bg = { type: 'image', data };
    applyBackground();
    persist();
    showToast('Đã đổi ảnh nền ✨');
  } catch {
    showToast('Không đọc được ảnh này');
  }
}

async function setAvatarFromFile(file) {
  if (!checkFile(file)) return;
  try {
    const data = await compressImage(file, { maxSize: 512, quality: 0.85, keepPng: true });
    state.avatar = data;
    applyAvatar();
    persist();
    showToast('Đã đổi avatar ✨');
  } catch {
    showToast('Không đọc được ảnh này');
  }
}

/* ---------- Chọn file ---------- */
bgInput.addEventListener('change', () => {
  const file = bgInput.files[0];
  if (file) setBackgroundFromFile(file);
  bgInput.value = '';
});

avatarInput.addEventListener('change', () => {
  const file = avatarInput.files[0];
  if (file) setAvatarFromFile(file);
  avatarInput.value = '';
});

avatarPick.addEventListener('click', () => avatarInput.click());

/* ---------- Kéo – thả ---------- */
window.addEventListener('dragover', (e) => {
  e.preventDefault();
  document.body.classList.add('dragging');
});

window.addEventListener('dragleave', (e) => {
  if (e.relatedTarget === null) document.body.classList.remove('dragging');
});

window.addEventListener('drop', (e) => {
  e.preventDefault();
  document.body.classList.remove('dragging');
  const file = e.dataTransfer.files && e.dataTransfer.files[0];
  if (file) setBackgroundFromFile(file);
});

avatarWrap.addEventListener('dragover', (e) => {
  e.preventDefault();
  e.stopPropagation();
  avatarWrap.classList.add('dragover');
});

avatarWrap.addEventListener('dragleave', () => avatarWrap.classList.remove('dragover'));

avatarWrap.addEventListener('drop', (e) => {
  e.preventDefault();
  e.stopPropagation();
  avatarWrap.classList.remove('dragover');
  document.body.classList.remove('dragging');
  const file = e.dataTransfer.files && e.dataTransfer.files[0];
  if (file) setAvatarFromFile(file);
});

/* ---------- Panel tùy chỉnh ---------- */
function togglePanel(force) {
  const open = typeof force === 'boolean' ? force : !panel.classList.contains('open');
  panel.classList.toggle('open', open);
  gearBtn.setAttribute('aria-expanded', String(open));
}

gearBtn.addEventListener('click', () => togglePanel());
$('#panelClose').addEventListener('click', () => togglePanel(false));

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') togglePanel(false);
});

document.addEventListener('pointerdown', (e) => {
  if (!panel.classList.contains('open')) return;
  if (!panel.contains(e.target) && !gearBtn.contains(e.target)) togglePanel(false);
});

$('#resetBtn').addEventListener('click', () => {
  if (sessionSong) URL.revokeObjectURL(sessionSong.src);
  sessionSong = null;
  state = defaultState();
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* bỏ qua */
  }
  applyBackground();
  applyAvatar();
  applySongToPlayer();
  syncSongInputs();
  statusInput.value = state.status;
  miniSub.textContent = state.status;
  showToast('Đã khôi phục mặc định');
});

/* ---------- Gán nhạc ---------- */
const songTitleInput = $('#songTitleInput');
const songUrlInput = $('#songUrlInput');
const songFileInput = $('#songFileInput');
const statusInput = $('#statusInput');

statusInput.addEventListener('input', () => {
  state.status = statusInput.value.trim() || 'đang code gì đó…';
  miniSub.textContent = state.status;
  persist();
});

function syncSongInputs() {
  songTitleInput.value = state.song.title === DEFAULT_SONG.title ? '' : state.song.title;
  songUrlInput.value = state.song.src || '';
}

$('#applySongBtn').addEventListener('click', () => {
  const title = songTitleInput.value.trim();
  const url = songUrlInput.value.trim();
  if (!url) {
    showToast('Dán link nhạc trước đã nhé');
    return;
  }
  if (/youtube\.com|youtu\.be/i.test(url)) {
    showToast('YouTube chưa hỗ trợ, dùng link mp3 trực tiếp hoặc Spotify nhé');
    return;
  }
  if (!/^(https?:\/\/|data:audio\/)/i.test(url)) {
    showToast('Link cần bắt đầu bằng http(s):// (vd: …/baihat.mp3)');
    return;
  }
  if (sessionSong) URL.revokeObjectURL(sessionSong.src);
  sessionSong = null;
  state.song = { title: title || 'Bài hát của tôi', src: url };
  persist();
  applySongToPlayer();
  syncSongInputs();
  showToast('Đã gán nhạc 🎵');
  if (!parseSpotify(url)) {
    audio.play().catch(() => {
      /* trình duyệt có thể chặn tự phát: người dùng bấm ▶ là được */
    });
  }
});

songFileInput.addEventListener('change', () => {
  const file = songFileInput.files[0];
  songFileInput.value = '';
  if (!file) return;
  if (!file.type.startsWith('audio/')) {
    showToast('Chỉ nhận file âm thanh thôi nhé');
    return;
  }
  if (sessionSong) URL.revokeObjectURL(sessionSong.src);
  sessionSong = { title: file.name.replace(/\.[^.]+$/, ''), src: URL.createObjectURL(file) };
  applySongToPlayer();
  showToast('Đã nạp file nhạc (chỉ dùng trong phiên này)');
});

$('#clearSongBtn').addEventListener('click', () => {
  if (sessionSong) URL.revokeObjectURL(sessionSong.src);
  sessionSong = null;
  state.song = { ...DEFAULT_SONG };
  persist();
  syncSongInputs();
  applySongToPlayer();
  showToast('Đã xóa nhạc');
});

/* ---------- Trình phát nhạc ---------- */
const MOCK_LENGTH = 204; // 3:24 cho bản demo khi chưa gán nhạc
let mockElapsed = 0;
let mockTimer = null;
let playing = false;
let sessionSong = null; // file nhạc chọn từ máy: chỉ dùng trong phiên này

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function isRealAudio() {
  return Boolean(audio.getAttribute('src'));
}

function parseSpotify(url) {
  const match = url.match(
    /open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|album|playlist|episode|show|artist)\/([A-Za-z0-9]+)/
  );
  return match ? { kind: match[1], id: match[2] } : null;
}

function renderPlayer() {
  const hasDuration = isFinite(audio.duration) && audio.duration > 0;
  const total = isRealAudio() && hasDuration ? audio.duration : MOCK_LENGTH;
  const elapsed = isRealAudio() ? audio.currentTime || 0 : mockElapsed;
  progressFill.style.width = `${total ? (elapsed / total) * 100 : 0}%`;
  timeNow.textContent = formatTime(elapsed);
  timeTotal.textContent = formatTime(total);
  playBtn.textContent = playing ? '❚❚' : '▶';
  playBtn.setAttribute('aria-label', playing ? 'Tạm dừng' : 'Phát');
}

function applySongToPlayer() {
  const song = sessionSong || state.song;
  clearInterval(mockTimer);
  mockTimer = null;
  songName.textContent = song.title || 'Chưa có nhạc';

  const spotify = song.src ? parseSpotify(song.src) : null;
  if (spotify) {
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    spotifyFrame.src = `https://open.spotify.com/embed/${spotify.kind}/${spotify.id}?utm_source=generator&theme=0`;
    spotifyWrap.hidden = false;
    playerEl.hidden = true;
    playing = false;
    renderPlayer();
    return;
  }

  spotifyWrap.hidden = true;
  spotifyFrame.removeAttribute('src');
  playerEl.hidden = false;

  if (song.src) {
    audio.src = song.src;
    audio.load();
  } else {
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    mockElapsed = 0;
  }
  playing = false;
  renderPlayer();
}

async function togglePlay() {
  if (isRealAudio()) {
    if (audio.paused) {
      try {
        await audio.play();
      } catch {
        showToast('Không phát được link này, kiểm tra lại nhé');
      }
    } else {
      audio.pause();
    }
  } else {
    playing = !playing;
    if (playing) {
      mockTimer = setInterval(() => {
        mockElapsed = (mockElapsed + 1) % MOCK_LENGTH;
        renderPlayer();
      }, 1000);
    } else {
      clearInterval(mockTimer);
      mockTimer = null;
    }
    renderPlayer();
  }
}

playBtn.addEventListener('click', togglePlay);

audio.addEventListener('play', () => {
  playing = true;
  renderPlayer();
});

audio.addEventListener('pause', () => {
  playing = false;
  renderPlayer();
});

audio.addEventListener('timeupdate', renderPlayer);
audio.addEventListener('loadedmetadata', renderPlayer);

audio.addEventListener('ended', () => {
  playing = false;
  renderPlayer();
});

audio.addEventListener('error', () => {
  if (isRealAudio()) showToast('Không tải được nhạc từ link này');
});

progressBar.addEventListener('click', (e) => {
  if (!isRealAudio() || !isFinite(audio.duration) || !audio.duration) return;
  const rect = progressBar.getBoundingClientRect();
  const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
  audio.currentTime = ratio * audio.duration;
  renderPlayer();
});

/* ---------- Cánh hoa rơi ---------- */
function spawnPetals(count = 16) {
  const container = $('#petals');
  for (let i = 0; i < count; i++) {
    const petal = document.createElement('span');
    petal.className = 'petal';
    const size = 8 + Math.random() * 8;
    petal.style.width = `${size}px`;
    petal.style.height = `${size * 0.8}px`;
    petal.style.left = `${Math.random() * 100}vw`;
    petal.style.opacity = String(0.3 + Math.random() * 0.5);
    petal.style.setProperty('--drift', `${Math.random() * 180 - 90}px`);
    petal.style.animationDuration = `${9 + Math.random() * 10}s`;
    petal.style.animationDelay = `${-Math.random() * 20}s`;
    container.appendChild(petal);
  }
}

/* ---------- Lượt xem ---------- */
function initViews() {
  const key = 'arl-bio-views';
  let views;
  try {
    views = parseInt(localStorage.getItem(key) || '12340', 10) + 1;
    localStorage.setItem(key, String(views));
  } catch {
    views = 12341;
  }
  $('#views').textContent = `👁 ${views.toLocaleString('vi-VN')} lượt xem`;
}

/* ---------- Khởi tạo ---------- */
applyBackground();
applyAvatar();
syncSongInputs();
applySongToPlayer();
statusInput.value = state.status;
miniSub.textContent = state.status;
initViews();
spawnPetals();
