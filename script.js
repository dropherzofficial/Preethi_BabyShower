const intro = document.getElementById("introScreen");
const story = document.getElementById("storyScreen");
const details = document.getElementById("detailsScreen");
const petals = document.getElementById("petalLayer");
const musicButton = document.getElementById("musicButton");
const musicLabel = document.getElementById("musicLabel");
const inviteAudio = document.getElementById("inviteAudio");
let musicOn = false;
let opening = false;

// Change the visible screen immediately; don't wait for music or smooth scrolling.
function showScene(scene) {
  [intro, story, details].forEach(s => s.classList.add("hidden"));
  scene.classList.remove("hidden");
  window.scrollTo(0, 0);
  if (scene !== intro && !matchMedia("(prefers-reduced-motion: reduce)").matches) releasePetals(8);
}
function releasePetals(count = 8) {
  if (!petals) return;
  const glyphs = ["✿", "❀", "✧"];
  for (let i = 0; i < count; i++) {
    const p = document.createElement("span");
    p.className = "petal";
    p.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
    p.style.left = Math.random() * 100 + "%";
    p.style.fontSize = (10 + Math.random() * 12) + "px";
    p.style.animationDuration = (8 + Math.random() * 5) + "s";
    p.style.setProperty("--drift", (Math.random() * 120 - 60) + "px");
    petals.appendChild(p);
    setTimeout(() => p.remove(), 14000);
  }
}

function updateMusicUI(on) {
  musicOn = on;
  musicButton.setAttribute("aria-pressed", String(on));
  musicLabel.textContent = on ? "Pause music" : "Play flute";
}
function startMusicFromTap() {
  // Calling play() directly in the tap handler preserves iOS/Android user activation.
  inviteAudio.volume = 0.68;
  const playRequest = inviteAudio.play();
  if (playRequest && typeof playRequest.then === "function") {
    playRequest.then(() => updateMusicUI(true)).catch(() => {
      updateMusicUI(false);
      musicLabel.textContent = "Tap to play music";
    });
  } else {
    updateMusicUI(true);
  }
}
function stopMusic() {
  inviteAudio.pause();
  updateMusicUI(false);
}

document.getElementById("openInvitation").addEventListener("click", () => {
  if (opening) return;
  opening = true;
  showScene(story);
  startMusicFromTap();
  setTimeout(() => { opening = false; }, 500);
});
const locationButton = document.getElementById("locationButton");

// Pause as soon as the visitor touches the location control.
locationButton.addEventListener("pointerdown", () => {
  stopMusic();
}, { capture: true });

// Navigate in the same tab only after pausing. This avoids leaving the
// invitation playing in a background tab on mobile browsers.
locationButton.addEventListener("click", (event) => {
  event.preventDefault();
  stopMusic();
  const mapUrl = locationButton.href;
  window.location.assign(mapUrl);
}, { capture: true });

// Extra safety for mobile browsers that background or suspend the page.
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopMusic();
});
window.addEventListener("pagehide", stopMusic);
document.getElementById("showDetails").addEventListener("click", () => showScene(details));
document.getElementById("replayButton").addEventListener("click", () => showScene(intro));
musicButton.addEventListener("click", () => {
  if (musicOn && !inviteAudio.paused) stopMusic();
  else startMusicFromTap();
});
inviteAudio.addEventListener("pause", () => updateMusicUI(false));
inviteAudio.addEventListener("playing", () => updateMusicUI(true));

function updateCountdown() {
  const target = new Date("2026-12-23T13:00:00+05:30").getTime();
  let diff = Math.max(0, target - Date.now());
  const days = Math.floor(diff / 86400000); diff %= 86400000;
  const hours = Math.floor(diff / 3600000); diff %= 3600000;
  const minutes = Math.floor(diff / 60000); diff %= 60000;
  const seconds = Math.floor(diff / 1000);
  document.getElementById("days").textContent = String(days).padStart(2, "0");
  document.getElementById("hours").textContent = String(hours).padStart(2, "0");
  document.getElementById("minutes").textContent = String(minutes).padStart(2, "0");
  document.getElementById("seconds").textContent = String(seconds).padStart(2, "0");
  if (target <= Date.now()) document.getElementById("countdown").innerHTML = "<strong>Today is the special day!</strong>";
}
updateCountdown();
setInterval(updateCountdown, 1000);
const inviteText = encodeURIComponent("Hi! Thank you for being part of Preethi's baby shower celebration on Wednesday, 23rd December 2026 at 1:00 PM, GH Party Hall, Banaswadi, Bengaluru. Sending love and blessings!");
document.getElementById("rsvpButton").href = "https://wa.me/?text=" + inviteText;
