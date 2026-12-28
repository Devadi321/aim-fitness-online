// Enquiries go to this WhatsApp number (Rahul)
const WHATSAPP = "917025993202";

const $ = id => document.getElementById(id);

// Phone menu
const nav = $("nav"), menu = $("menu");
const setMenu = open => { nav.classList.toggle("open", open); menu.setAttribute("aria-expanded", open); };
menu.onclick = () => setMenu(!nav.classList.contains("open"));
nav.onclick = e => e.target.closest("a") && setMenu(false);
addEventListener("keydown", e => {
  if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); menu.focus(); }
});

// Before and after divider
const seam = $("seam"), pull = seam.parentNode;
let touched = false;
seam.oninput = e => { touched = true; pull.style.setProperty("--s", e.target.value); };
seam.onpointerdown = () => touched = true;

// One-time hint: slide the divider once so visitors see it can be dragged
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  new IntersectionObserver((entries, obs) => {
    if (!entries[0].isIntersecting) return;
    obs.disconnect();
    const keys = [[0, 50], [0.35, 80], [0.7, 25], [1, 50]], start = performance.now();
    const tick = now => {
      if (touched) return;
      const t = Math.min(1, (now - start) / 1800);
      const i = keys.findIndex((k, n) => n && t <= k[0]);
      const [t0, v0] = keys[i - 1], [t1, v1] = keys[i];
      const p = (t - t0) / (t1 - t0), ease = p * p * (3 - 2 * p);
      seam.value = v0 + (v1 - v0) * ease;
      pull.style.setProperty("--s", seam.value);
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, { threshold: 0.4 }).observe(pull);
}

// Buttons that fill in the form
const choose = (field, value) => {
  $(field).value = value;
  $("join").scrollIntoView();
  $("name").focus({ preventScroll: true });
};
document.querySelectorAll("[data-goal]").forEach(b => b.onclick = () => choose("goal", b.dataset.goal));
document.querySelectorAll("[data-mode]").forEach(b => b.onclick = () => choose("mode", b.dataset.mode));

// BMI
const RANGES = [
  [18.5, "Underweight", "Muscle Gain", "Eating more, with enough protein, and training step by step can help. If you lost weight without trying, see a doctor first."],
  [25, "Healthy range", "Maintain & Tone", "Maintain & Tone helps you hold your weight and get stronger."],
  [30, "Overweight", "Weight Loss", "A steady plan works better than a crash diet. Weight Loss is a good place to start."],
  [Infinity, "Obese range", "Weight Loss", "Start gently, and talk to your doctor before you begin. Weight Loss is the program to ask about."]
];
let program;
const bmi = () => {
  const m = $("height").value / 100, kg = +$("weight").value, v = kg / m ** 2;
  const i = RANGES.findIndex(r => v < r[0]), [, label, goal, tip] = RANGES[i];
  program = goal;
  $("heightOut").textContent = $("height").value + " cm";
  $("weightOut").textContent = kg + " kg";
  $("bmiNum").textContent = (Math.floor(v * 10) / 10).toFixed(1);
  $("bmiTip").textContent = (v >= 23 && v < 25
    ? "This is healthy on the WHO scale, but Indian guidelines count 23 and above as overweight. " : "") + tip;
  $("bmiKg").textContent = `${Math.ceil(18.5 * m * m)} to ${Math.floor(24.99 * m * m)} kg`;
  $("bmiMark").style.left = Math.min(99, Math.max(1, (v - 15) * 5)) + "%";
  document.querySelectorAll(".bar span").forEach((s, n) => s.classList.toggle("on", n === i));
  $("bmiLabel").textContent = label;
};
$("height").oninput = $("weight").oninput = bmi;
$("bmiGo").onclick = () => choose("goal", program);
bmi();

// Enquiry
$("form").onsubmit = e => {
  e.preventDefault();
  const v = id => $(id).value.trim();
  const text = ["Hi Aim Fitness Online! I would like to join.", `Name: ${v("name")}`, `Goal: ${v("goal")}`, `Training: ${v("mode")}`,
    v("note") && `About me: ${v("note")}`].filter(Boolean).join("\n");
  open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
};
