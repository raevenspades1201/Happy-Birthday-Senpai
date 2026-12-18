// PERSONALIZE ME: edit the letter below, then change the birthday date on the page.
const LETTER_TEXT = `Happy birthday! ♡

I hope you never forget how much goodness you bring into the world simply by being yourself.

May this new chapter give you room to grow, to explore, to rest, and to become everything you dream of becoming. I hope you find joy in the little things, bravery when life feels uncertain, and people who make you feel at home.

Keep choosing yourself. Keep making wishes. There is so much waiting for you.

With love,
Someone who thinks you're wonderful ♡`;

document.getElementById('letterBody').textContent = LETTER_TEXT;
document.getElementById('letterPreview').textContent = LETTER_TEXT.split('\n\n')[1] || 'A little note, written just for you.';

// Candle: tap fallback
const flame = document.getElementById('flame');
const wishMessage = document.getElementById('wishMessage');
function extinguishCandle() {
  flame.classList.add('out');
  wishMessage.textContent = 'Your wish is on its way. ✨';
  document.getElementById('blowButton').textContent = 'Wish made! ♡';
  document.getElementById('blowButton').disabled = true;
}
document.getElementById('blowButton').addEventListener('click', extinguishCandle);

// Optional microphone blow detection. Requires HTTPS or localhost and permission.
let audioContext, analyser, micStream, micActive = false, blowTimer;
document.getElementById('micButton').addEventListener('click', async () => {
  const status = document.getElementById('micStatus');
  if (!navigator.mediaDevices?.getUserMedia) {
    status.textContent = 'Microphone access is unavailable here. Use the candle button instead.';
    return;
  }
  try {
    micStream = await navigator.mediaDevices.getUserMedia({audio:true});
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    analyser = audioContext.createAnalyser();
    analyser.fftSize = 1024;
    audioContext.createMediaStreamSource(micStream).connect(analyser);
    micActive = true;
    status.textContent = 'Listening… blow gently toward your microphone!';
    const samples = new Uint8Array(analyser.fftSize);
    let loudFrames = 0;
    const listen = () => {
      if (!micActive || flame.classList.contains('out')) return;
      analyser.getByteTimeDomainData(samples);
      let sum = 0;
      for (const value of samples) { const n = (value - 128) / 128; sum += n*n; }
      const rms = Math.sqrt(sum / samples.length);
      loudFrames = rms > 0.13 ? loudFrames + 1 : Math.max(0, loudFrames - 1);
      if (loudFrames > 7) {
        extinguishCandle();
        status.textContent = 'You did it! Happy birthday. ♡';
        micActive = false;
        micStream.getTracks().forEach(t => t.stop());
        audioContext.close();
        return;
      }
      requestAnimationFrame(listen);
    };
    listen();
  } catch (error) {
    status.textContent = 'Microphone permission was not granted. You can still tap the candle button.';
  }
});

// Photo carousel. Images selected here are kept in memory for this visit.
let photos = [], photoIndex = 0;
const frame = document.getElementById('carouselFrame');
function showPhoto() {
  if (!photos.length) return;
  const photo = photos[photoIndex];
  frame.innerHTML = '';
  const img = document.createElement('img');
  img.src = photo.url; img.alt = photo.name || 'Birthday memory';
  frame.appendChild(img);
  document.getElementById('photoCaption').textContent = photo.name || 'a little moment to remember';
  document.getElementById('photoCount').textContent = `${photoIndex + 1} / ${photos.length}`;
}
document.getElementById('photoUpload').addEventListener('change', event => {
  for (const file of event.target.files) {
    if (file.type.startsWith('image/')) photos.push({url:URL.createObjectURL(file), name:file.name.replace(/\.[^.]+$/, '')});
  }
  photoIndex = 0; showPhoto(); event.target.value = '';
});
document.getElementById('prevPhoto').addEventListener('click', () => { if (photos.length) { photoIndex = (photoIndex - 1 + photos.length) % photos.length; showPhoto(); }});
document.getElementById('nextPhoto').addEventListener('click', () => { if (photos.length) { photoIndex = (photoIndex + 1) % photos.length; showPhoto(); }});

// Scratch card canvas. The overlay is cleared as the visitor scratches.
const scratchCanvas = document.getElementById('scratchCanvas');
const ctx = scratchCanvas.getContext('2d', {willReadFrequently:true});
const scratchImage = document.getElementById('secretImage');
const scratchEmpty = document.getElementById('scratchEmpty');
let scratching = false, scratchReady = false;
function prepareScratch() {
  const rect = scratchCanvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  scratchCanvas.width = Math.max(1, Math.round(rect.width*dpr));
  scratchCanvas.height = Math.max(1, Math.round(rect.height*dpr));
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#c7b59d'; ctx.fillRect(0,0,rect.width,rect.height);
  ctx.fillStyle = '#f0e5d4'; ctx.font = '18px Caveat, cursive'; ctx.textAlign = 'center';
  ctx.fillText('scratch here to reveal ♡', rect.width/2, rect.height/2);
  ctx.globalCompositeOperation = 'destination-out';
  scratchReady = true;
}
document.getElementById('scratchUpload').addEventListener('change', event => {
  const file = event.target.files[0];
  if (!file) return;
  scratchImage.src = URL.createObjectURL(file);
  scratchEmpty.classList.add('hidden');
  requestAnimationFrame(prepareScratch);
  event.target.value = '';
});
function scratchAt(event) {
  if (!scratchReady) return;
  const rect = scratchCanvas.getBoundingClientRect();
  const x = event.clientX - rect.left, y = event.clientY - rect.top;
  ctx.beginPath(); ctx.arc(x,y,19,0,Math.PI*2); ctx.fill();
}
scratchCanvas.addEventListener('pointerdown', event => { scratching = true; scratchCanvas.setPointerCapture(event.pointerId); scratchAt(event); });
scratchCanvas.addEventListener('pointermove', event => { if (scratching) scratchAt(event); });
['pointerup','pointercancel','lostpointercapture'].forEach(name => scratchCanvas.addEventListener(name, () => scratching = false));
window.addEventListener('resize', () => { if (scratchImage.src) prepareScratch(); });

// Moon phase and age calculation. Phase is an approximation using the synodic month.
const birthdayInput = document.getElementById('birthdayInput');
const synodicMonth = 29.530588853;
const knownNewMoon = Date.UTC(2000,0,6,18,14);
const phaseNames = ['New Moon','Waxing Crescent','First Quarter','Waxing Gibbous','Full Moon','Waning Gibbous','Last Quarter','Waning Crescent'];
const phaseDescriptions = [
  'A fresh beginning, full of possibility.',
  'A time for curiosity, hope, and new intentions.',
  'A moment to gather courage and take a step forward.',
  'Growing, glowing, and getting closer to your fullest light.',
  'Bright, beautiful, and full of possibility.',
  'A time to reflect on how far you have come.',
  'A moment to release what no longer needs to follow you.',
  'A gentle pause before a brand-new beginning.'
];
function updateBirthday() {
  if (!birthdayInput.value) return;
  const date = new Date(birthdayInput.value + 'T12:00:00');
  const utc = Date.UTC(date.getFullYear(),date.getMonth(),date.getDate(),12);
  let age = new Date().getFullYear() - date.getFullYear();
  const now = new Date();
  const birthdayThisYear = new Date(now.getFullYear(), date.getMonth(), date.getDate());
  if (now < birthdayThisYear) age--;
  document.getElementById('ageNumber').textContent = Math.max(0,age);
  document.getElementById('ageLabel').textContent = age === 1 ? 'year old' : 'years old';
  const days = Math.floor((Date.now() - utc) / 86400000);
  document.getElementById('liveAge').textContent = days >= 0 ? `${days.toLocaleString()} days since this chapter began` : 'A future birthday — how exciting!';
  const daysSince = (utc - knownNewMoon) / 86400000;
  const phase = ((daysSince % synodicMonth) + synodicMonth) % synodicMonth / synodicMonth;
  const index = Math.round(phase * 8) % 8;
  document.getElementById('moonPhase').textContent = phaseNames[index];
  document.getElementById('moonDescription').textContent = phaseDescriptions[index];
  const emoji = ['●','◔','◐','◕','○','◕','◑','◔'][index];
  document.getElementById('moonArt').innerHTML = `<span aria-label="${phaseNames[index]}">${emoji}</span>`;
}
birthdayInput.addEventListener('change', updateBirthday);
updateBirthday();

// Open letter modal and envelope animation.
const modal = document.getElementById('letterModal');
document.getElementById('openLetter').addEventListener('click', () => {
  document.getElementById('envelope').classList.add('open');
  modal.hidden = false;
});
document.getElementById('closeLetter').addEventListener('click', () => { modal.hidden = true; });
modal.addEventListener('click', event => { if (event.target === modal) modal.hidden = true; });
document.addEventListener('keydown', event => { if (event.key === 'Escape') modal.hidden = true; });

// Spotify: accepts Spotify track / album / playlist / episode links and embeds them.
function spotifyEmbedUrl(raw) {
  try {
    const url = new URL(raw);
    if (!['open.spotify.com','www.open.spotify.com'].includes(url.hostname)) return null;
    const match = url.pathname.match(/^\/(track|album|playlist|episode)\/([A-Za-z0-9]+)$/);
    if (!match) return null;
    return `https://open.spotify.com/embed/${match[1]}/${match[2]}?utm_source=generator`;
  } catch { return null; }
}
document.getElementById('addSong').addEventListener('click', () => {
  const input = document.getElementById('spotifyUrl');
  const status = document.getElementById('songStatus');
  const embed = spotifyEmbedUrl(input.value.trim());
  if (!embed) { status.textContent = 'Please paste a valid Spotify track, album, playlist, or episode link.'; return; }
  const empty = document.querySelector('.empty-songs'); if (empty) empty.remove();
  const item = document.createElement('div'); item.className = 'song-item';
  const iframe = document.createElement('iframe');
  iframe.src = embed; iframe.loading = 'lazy'; iframe.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture'; iframe.title = 'Spotify music player';
  item.appendChild(iframe); document.getElementById('songList').appendChild(item);
  input.value = ''; status.textContent = 'Added to the birthday soundtrack ♫';
});
