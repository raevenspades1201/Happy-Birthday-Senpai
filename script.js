
// =====================================
// BIRTHDAY CANDLE + AUTOMATIC SONG
// =====================================

const flame = document.getElementById("flame");
const wishMessage = document.getElementById("wishMessage");
const birthdaySong = document.getElementById("birthdaySong");

let audioContext;
let analyser;
let micStream;
let micActive = false;
let isBlownOut = false;
let loudFrames = 0;
let audioUnlocked = false;


// =====================================
// UNLOCK AUDIO ON FIRST PAGE INTERACTION
// =====================================

async function unlockBirthdayAudio() {
    if (audioUnlocked || !birthdaySong) return;

    try {
        birthdaySong.muted = true;
        await birthdaySong.play();

        birthdaySong.pause();
        birthdaySong.currentTime = 0;
        birthdaySong.muted = false;

        audioUnlocked = true;
        console.log("Birthday audio unlocked!");

    } catch (error) {
        birthdaySong.muted = false;
        console.log("Audio unlock failed:", error);
    }
}

document.addEventListener("pointerdown", unlockBirthdayAudio);


// =====================================
// START MICROPHONE
// =====================================

async function startMicrophone() {
    if (!navigator.mediaDevices?.getUserMedia) {
        console.log("Microphone is not supported.");
        return;
    }

    try {
        micStream = await navigator.mediaDevices.getUserMedia({
            audio: true
        });

        audioContext = new (window.AudioContext ||
            window.webkitAudioContext)();

        if (audioContext.state === "suspended") {
            await audioContext.resume();
        }

        analyser = audioContext.createAnalyser();
        analyser.fftSize = 2048;

        const microphone =
            audioContext.createMediaStreamSource(micStream);

        microphone.connect(analyser);

        micActive = true;

        // Show wish instruction after microphone permission
        if (wishMessage) {
            wishMessage.textContent =
                "Feel this moment and make a wish as you blow your candle ♡";
        }

        detectBlowing();

    } catch (error) {
        console.error("Microphone permission error:", error);

        if (wishMessage) {
            wishMessage.textContent =
                "You gotta use microphone to blow the candle, Mr. birthday boy!";
        }
    }
}


// =====================================
// DETECT BLOWING
// =====================================

function detectBlowing() {
    if (!micActive || isBlownOut) return;

    const dataArray = new Uint8Array(analyser.fftSize);

    analyser.getByteTimeDomainData(dataArray);

    let sum = 0;

    for (let i = 0; i < dataArray.length; i++) {
        const normalized = (dataArray[i] - 128) / 128;
        sum += normalized * normalized;
    }

    const volume = Math.sqrt(sum / dataArray.length);

    if (volume > 0.13) {
        loudFrames++;
    } else {
        loudFrames = 0;
    }

    if (loudFrames > 7) {
        extinguishCandle();
        return;
    }

    requestAnimationFrame(detectBlowing);
}


// =====================================
// EXTINGUISH CANDLE
// =====================================

function extinguishCandle() {
    if (isBlownOut) return;

    isBlownOut = true;
    micActive = false;

    // Extinguish flame
    if (flame) {
        flame.classList.add("out");
    }

    // Display birthday message
    if (wishMessage) {
        wishMessage.textContent =
            "Happy birthday, mon cher... Happy 23rd... I love you ♡";
    }

    // Play the complete uploaded MP3
    if (birthdaySong) {
        birthdaySong.currentTime = 0;

        birthdaySong.play().catch(error => {
            console.log("Song playback failed:", error);
            if (wishMessage) {
                wishMessage.textContent +=
                    " Please tap the page once to start the song ♡";
            }
        });
    }

    // Stop microphone
    if (micStream) {
        micStream.getTracks().forEach(track => track.stop());
    }

    // Close audio context
    if (audioContext && audioContext.state !== "closed") {
        audioContext.close();
    }

    // Scroll to song section if available
    const songList = document.getElementById("songList");

    if (songList) {
        songList.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    }
}


// =====================================
// AUTOMATIC MICROPHONE REQUEST
// =====================================

window.addEventListener("load", startMicrophone);
