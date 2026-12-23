"use strict";

/* ---------- Navegación entre pantallas ---------- */
const screens = document.querySelectorAll(".screen");
function goTo(id) {
  screens.forEach(s => s.classList.toggle("active", s.id === id));
}

/* ---------- Pétalos cayendo ---------- */
(function petals() {
  const box = document.getElementById("petals");
  const colors = ["#f7a8c4", "#f27ba7", "#fbd3e0", "#e3c878", "#f6c6d8"];
  for (let i = 0; i < 26; i++) {
    const p = document.createElement("span");
    p.className = "petal";
    const size = 8 + Math.random() * 12;
    p.style.width = size + "px";
    p.style.height = size * 0.82 + "px";
    p.style.left = Math.random() * 100 + "vw";
    p.style.background = colors[i % colors.length];
    p.style.animationDuration = 9 + Math.random() * 9 + "s";
    p.style.animationDelay = -Math.random() * 14 + "s";
    box.appendChild(p);
  }
})();

/* ---------- Confeti ---------- */
const canvas = document.getElementById("confetti");
const ctx = canvas.getContext("2d");
let particles = [];
let confettiRunning = false;

function sizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
sizeCanvas();
window.addEventListener("resize", sizeCanvas);

function burst(x, y, count) {
  const colors = ["#e75480", "#c2185b", "#c9a24b", "#e3c878", "#f7a8c4", "#ffffff"];
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 3 + Math.random() * 8;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 4,
      size: 4 + Math.random() * 7,
      color: colors[i % colors.length],
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      life: 1,
      decay: 0.006 + Math.random() * 0.008,
      circle: Math.random() < 0.4
    });
  }
  if (!confettiRunning) {
    confettiRunning = true;
    requestAnimationFrame(confettiTick);
  }
}

function confettiTick() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles = particles.filter(p => p.life > 0 && p.y < canvas.height + 30);
  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.16;
    p.vx *= 0.99;
    p.rot += p.vr;
    p.life -= p.decay;
    ctx.save();
    ctx.globalAlpha = Math.max(p.life, 0);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    if (p.circle) {
      ctx.beginPath();
      ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    }
    ctx.restore();
  }
  if (particles.length) {
    requestAnimationFrame(confettiTick);
  } else {
    confettiRunning = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

function burstCenter(count) {
  burst(window.innerWidth / 2, window.innerHeight * 0.42, count);
}

/* ---------- Soniditos suaves ---------- */
let audioCtx = null;
function tone(freq, delay, dur, type, gain) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const t = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(gain || 0.08, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + dur);
  } catch (e) { /* sin sonido, no pasa nada */ }
}

function chime() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.09, 0.7, "sine", 0.07));
}
function popSound() {
  tone(620, 0, 0.12, "triangle", 0.12);
  tone(180, 0, 0.1, "sine", 0.1);
}

/* ---------- 1. Abrir el regalo ---------- */
const gift = document.getElementById("gift");
let giftOpened = false;
gift.addEventListener("click", () => {
  if (giftOpened) return;
  giftOpened = true;
  gift.classList.add("opening");
  chime();
  const r = gift.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height * 0.35, 130);
  setTimeout(() => burstCenter(70), 350);
  setTimeout(() => goTo("s-hello"), 1150);
});

/* ---------- 2. Sí / No juguetón ---------- */
document.getElementById("btn-yes").addEventListener("click", () => goTo("s-balloons"));

const btnNo = document.getElementById("btn-no");
let noTries = 0;
const noTexts = ["No", "¿Segura?", "Piénsalo…", "Ya, sí"];
btnNo.addEventListener("click", () => {
  noTries++;
  if (noTries >= 3) {
    goTo("s-balloons");
    return;
  }
  btnNo.textContent = noTexts[noTries];
  const dx = (Math.random() - 0.5) * 180;
  const dy = (Math.random() - 0.5) * 130;
  btnNo.style.transform = `translate(${dx}px, ${dy}px) scale(${1 - noTries * 0.16})`;
});

/* ---------- 3. Globos ---------- */
let popped = 0;
document.querySelectorAll(".balloon").forEach(balloon => {
  balloon.addEventListener("click", () => {
    if (balloon.classList.contains("popped")) return;
    balloon.classList.add("popped");
    popSound();
    const slot = balloon.parentElement;
    const word = slot.querySelector(".balloon-word");
    word.textContent = balloon.dataset.word;
    slot.classList.add("revealed");
    // Partículas del estallido
    const r = balloon.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, 26);
    popped++;
    if (popped === 4) {
      chime();
      setTimeout(() => {
        document.getElementById("btn-balloons-next").classList.remove("hidden");
      }, 650);
    }
  });
});
document.getElementById("btn-balloons-next").addEventListener("click", () => goTo("s-candle"));

/* ---------- 4. La vela ---------- */
const flame = document.getElementById("flame");
const smoke = document.getElementById("smoke");
let candleOut = false;
document.getElementById("candle").addEventListener("click", () => {
  if (candleOut) return;
  candleOut = true;
  flame.classList.add("out");
  smoke.classList.add("rise");
  tone(392, 0, 0.6, "sine", 0.06);
  tone(523.25, 0.15, 0.8, "sine", 0.06);
  document.getElementById("candle-hint").textContent = "Tu deseo ya va en camino";
  setTimeout(() => {
    document.getElementById("btn-candle-next").classList.remove("hidden");
  }, 900);
});
document.getElementById("btn-candle-next").addEventListener("click", () => {
  goTo("s-reveal");
  setTimeout(() => burstCenter(90), 450);
  chime();
});

/* ---------- 5. Regalo revelado ---------- */
document.getElementById("btn-reveal-next").addEventListener("click", () => goTo("s-envelope"));

/* ---------- 6. Sobre y carta ---------- */
const envelope = document.getElementById("envelope");
let envelopeOpened = false;
envelope.addEventListener("click", () => {
  if (envelopeOpened) return;
  envelopeOpened = true;
  envelope.classList.add("opening");
  chime();
  setTimeout(() => {
    goTo("s-letter");
    setTimeout(() => burstCenter(110), 500);
  }, 1500);
});

/* ---------- 7. Repetir ---------- */
document.getElementById("btn-replay").addEventListener("click", () => {
  giftOpened = false;
  gift.classList.remove("opening");
  noTries = 0;
  btnNo.textContent = "No";
  btnNo.style.transform = "";
  popped = 0;
  document.querySelectorAll(".balloon").forEach(b => b.classList.remove("popped"));
  document.querySelectorAll(".balloon-slot").forEach(s => s.classList.remove("revealed"));
  document.getElementById("btn-balloons-next").classList.add("hidden");
  candleOut = false;
  flame.classList.remove("out");
  smoke.classList.remove("rise");
  document.getElementById("candle-hint").textContent = "Toca la vela para soplarla";
  document.getElementById("btn-candle-next").classList.add("hidden");
  envelopeOpened = false;
  envelope.classList.remove("opening");
  goTo("s-gift");
});
