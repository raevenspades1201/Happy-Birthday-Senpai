
// ==========================================
// BIRTHDAY CANDLE + AUTOMATIC MICROPHONE
// ==========================================

const flame = document.getElementById('flame');
const wishMessage = document.getElementById('wishMessage');
const birthdaySong = document.getElementById('birthdaySong');

let audioContext;
let analyser;
let micStream;
let micActive = false;
let isBlownOut = false;

// ==========================================
// MICROPHONE INITIALIZATION
// ==========================================

async function startMicrophone() {

    if (!navigator.mediaDevices?.getUserMedia) {
        console.error('Microphone requires HTTPS or localhost.');
        return;
    }

    try {

        micStream = await navigator.mediaDevices.getUserMedia({
            audio: true
        });

        audioContext = new (
            window.AudioContext || window.webkitAudioContext
        )();

        analyser = audioContext.createAnalyser();
        analyser.fftSize = 1024;

        const source = audioContext.createMediaStreamSource(micStream);
        source.connect(analyser);

        micActive = true;

        if (wishMessage) {
            wishMessage.textContent =
                'Make your wish and blow out the candle...';
        }

        detectBlowing();

    } catch (error) {

        console.error('Microphone permission was not granted:', error);

        if (wishMessage) {
            wishMessage.textContent =
                'Turn on your microphone, Mr. Charles!';
        }

    }
}

// ==========================================
// BLOW DETECTION
// ==========================================

function detectBlowing() {

    const samples = new Uint8Array(analyser.fftSize);
    let loudFrames = 0;

    function listen() {

        if (!micActive || isBlownOut) return;

        analyser.getByteTimeDomainData(samples);

        let sum = 0;

        for (const value of samples) {
            const n = (value - 128) / 128;
            sum += n * n;
        }

        const volume = Math.sqrt(sum / samples.length);

        if (volume > 0.13) {
            loudFrames++;
        } else {
            loudFrames = Math.max(0, loudFrames - 1);
        }

        if (loudFrames > 7) {
            extinguishCandle();
            return;
        }

        requestAnimationFrame(listen);
    }

    listen();
}

// ==========================================
// EXTINGUISH CANDLE + PLAY BIRTHDAY SONG
// ==========================================

function extinguishCandle() {

    if (isBlownOut) return;

    isBlownOut = true;
    micActive = false;

    // Extinguish candle
    if (flame) {
        flame.classList.add('out');
    }

    // Show birthday message
    if (wishMessage) {
        wishMessage.textContent =
            'Happy birthday, mon cher... Happy 23rd... I love you ♡';
    }

    // Stop microphone
    if (micStream) {
        micStream.getTracks().forEach(track => track.stop());
    }

    // Close microphone audio context
    if (audioContext && audioContext.state !== 'closed') {
        audioContext.close();
    }

    // Play the complete MP3 song
    if (birthdaySong) {

        birthdaySong.currentTime = 0;

        birthdaySong.play().catch(error => {
            console.warn('Automatic playback was blocked:', error);
        });

    } else {
        console.error('Birthday audio element not found.');
    }

    // Scroll to song list if it exists
    const songList = document.getElementById('songList');

    if (songList) {
        songList.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// ==========================================
// AUTOMATIC START
// ==========================================

window.addEventListener('load', startMicrophone);
