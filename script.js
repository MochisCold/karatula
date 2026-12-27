// The page works without this file. It only adds things to play with.
const calm = matchMedia("(prefers-reduced-motion: reduce)");

// Restart a CSS animation by removing its class and adding it again.
function play(element, name) {
  element.classList.remove(name);
  void element.offsetWidth;
  element.classList.add(name);
}

// Headlights: switch between day and night.
const lamps = document.querySelectorAll(".lamp");
lamps.forEach((lamp) => {
  lamp.addEventListener("click", () => {
    const on = document.documentElement.classList.toggle("night");
    lamps.forEach((l) => l.setAttribute("aria-pressed", on));
  });
});

// Horn: two short beeps, made in the browser. No sound plays until you tap.
let audio;
function beep(start) {
  const volume = audio.createGain();
  volume.gain.setValueAtTime(0.06, start);
  volume.gain.linearRampToValueAtTime(0, start + 0.16);
  volume.connect(audio.destination);
  [392, 494].forEach((pitch) => {
    const tone = audio.createOscillator();
    tone.type = "square";
    tone.frequency.value = pitch;
    tone.connect(volume);
    tone.start(start);
    tone.stop(start + 0.17);
  });
}
document.querySelector(".grille").addEventListener("click", () => {
  play(document.querySelector(".jeepney"), "honk");
  audio = audio || new AudioContext();
  audio.resume();
  beep(audio.currentTime + 0.02);
  beep(audio.currentTime + 0.24);
});

// Bumper: every tap shows the next slogan. Add your own to the list.
const slogans = [
  "Huwag mo akong i-seen",
  "Slr, nag-debug lang",
  "Sana all, deployed",
  "Basta coder, sweet lover",
];
const plate = document.querySelector(".plate");
let slogan = 0;
plate.addEventListener("click", () => {
  slogan = (slogan + 1) % slogans.length;
  plate.textContent = slogans[slogan];
  play(plate, "flip");
});

// Signs: swing away from the side you touch.
document.querySelectorAll(".route-sign").forEach((sign) => {
  sign.addEventListener("pointerenter", (event) => {
    const box = sign.getBoundingClientRect();
    const fromLeft = event.clientX < box.left + box.width / 2;
    sign.style.setProperty("--push", fromLeft ? -1 : 1);
    play(sign, "swing");
  });
});

// Signs: paint each one the first time it scrolls into view.
if (!calm.matches) {
  const painter = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.remove("unpainted");
      painter.unobserve(entry.target);
    });
  }, { threshold: 0.4 });
  document.querySelectorAll(".board").forEach((board) => {
    board.classList.add("unpainted");
    painter.observe(board);
  });
}

// "Para po!": the parked jeepney leaves, and the next one pulls over.
const jeep = document.querySelector(".side-jeepney");
const wheels = jeep.querySelectorAll(".wheel");
let driving = false;

function drive(from, to, turn, time, easing) {
  wheels.forEach((w) => w.animate({ rotate: ["0deg", turn] }, { duration: time, easing }));
  return jeep.animate({ translate: [from, to] }, { duration: time, easing, fill: "forwards" }).finished;
}

document.querySelector(".para").addEventListener("click", async () => {
  if (driving || calm.matches) return;
  driving = true;
  await drive("0", "100vw", "720deg", 900, "ease-in");
  await drive("-100vw", "0", "1080deg", 1500, "cubic-bezier(0.15, 0.7, 0.3, 1)");
  await jeep.animate({ rotate: ["0deg", "1.2deg", "-0.6deg", "0deg"] }, { duration: 450 }).finished;
  driving = false;
});
