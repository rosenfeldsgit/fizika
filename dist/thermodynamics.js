import { labs, fmt } from "./thermodynamics-models.js";

const routes = ["molecules", "amount", "pressure", "gas-processes", "vapor", "phase-changes", "materials", "heat-transfer", "first-law", "heat-engines"];
const page = document.querySelector(".thermo-page");
const article = page.querySelector(".thermo-lab");
const title = article.querySelector("h2");
const tabs = [...page.querySelectorAll(".thermo-topics a")];
const controls = article.querySelector("#thermo-controls");
const scene = article.querySelector("#thermo-scene");
const chart = article.querySelector("#thermo-chart");
const question = article.querySelector("details");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const initial = lab => Object.fromEntries(lab.controls.map(c => [c.key, c.value]));
const states = labs.map(initial);
const model = () => labs[active].model(states[active], 0);
const svg = (art, name) => '<svg role="img" aria-label="' + name + '" viewBox="0 0 310 196">' + art + '</svg>';
let active = -1;
let inactiveControls = [];

const mi = name => "<mi>" + name + "</mi>";
const op = value => "<mo>" + value + "</mo>";
const n = value => "<mn>" + value + "</mn>";
const row = (...nodes) => "<mrow>" + nodes.join("") + "</mrow>";
const fraction = (a, b) => "<mfrac>" + a + b + "</mfrac>";
const sub = (a, b) => "<msub>" + mi(a) + mi(b) + "</msub>";
const power = (a, b) => "<msup>" + a + n(b) + "</msup>";
const equal = (a, ...rest) => row(a, op("="), ...rest);
const squaredSpeed = row(op("⟨"),power(mi("v"),2),op("⟩"));
const formulas = [
  () => [],
  () => [equal(mi("ν"),fraction(mi("m"),mi("M"))), equal(mi("N"),mi("ν"),sub("N","A"))],
  () => [equal(mi("p"),fraction(n(1),n(3)),mi("n"),sub("m","0"),squaredSpeed), equal(row(op("⟨"),sub("E","к"),op("⟩")),fraction(n(3),n(2)),mi("k"),mi("T"))],
  () => [equal(row(mi("p"),mi("V")),mi("ν"),mi("R"),mi("T"))],
  () => [equal(mi("φ"),fraction(mi("ρ"),sub("ρ","нас")),op("·"),n(100),op("%")), equal(mi("p"),sub("p","возд"),op("+"),sub("p","пара"))],
  () => [equal(mi("Q"),mi("c"),mi("m"),mi("ΔT")), equal(sub("Q","пл"),mi("λ"),mi("m")), equal(sub("Q","парообр"),mi("L"),mi("m"))],
  s => [s.mode?equal(mi("Δl"),mi("α"),sub("l","0"),mi("ΔT")):equal(mi("h"),fraction(row(n(2),mi("σ"),mi("cos"),mi("θ")),row(mi("ρ"),mi("g"),mi("r"))))],
  s => [
    [equal(mi("ΣQ"),n(0)), equal(mi("Q"),mi("c"),mi("m"),mi("ΔT"))],
    [equal(mi("P"),fraction(row(mi("κ"),mi("S"),mi("ΔT")),mi("l")))],
    [equal(mi("P"),mi("h"),mi("S"),mi("ΔT"))],
    [equal(mi("P"),mi("σ"),mi("S"),op("("),power(sub("T","гор"),4),op("−"),power(sub("T","хол"),4),op(")"))]
  ][s.mode],
  () => [equal(mi("Q"),mi("ΔU"),op("+"),mi("A")), equal(mi("A"),mi("p"),mi("ΔV"))],
  s => [[equal(sub("A","цикла"),op("("),sub("p","2"),op("−"),sub("p","1"),op(")"),op("("),sub("V","2"),op("−"),sub("V","1"),op(")"))],
    [equal(sub("η","макс"),n(1),op("−"),fraction(sub("T","хол"),sub("T","нагр")))],
    [equal(mi("ε"),fraction(sub("Q","хол"),mi("A")))]] [s.mode],
];

function relevant(key, s) {
  if (active === 1 && ["mass", "mol"].includes(key)) return key === (s.hold ? "mol" : "mass");
  if (active === 3 && ["v", "T"].includes(key)) return key === (s.proc === 2 ? "T" : "v");
  if (active === 6 && key !== "mode") return (s.mode ? ["dt", "metal"] : ["angle", "r"]).includes(key);
  if (active === 7 && key !== "mode") return s.mode ? key === "hot" : key !== "hot";
  if (active === 9 && key !== "mode") return s.mode ? key !== "step" : key === "step";
  return true;
}

function reference(s) {
  if (active === 6 && s.mode) return "13-2-thermal-expansion-of-solids-and-liquids";
  if (active === 7 && s.mode) return ["", "14-5-conduction", "14-6-convection", "14-7-radiation"][s.mode];
  if (active === 9 && s.mode) return ["", "15-4-carnots-perfect-heat-engine-the-second-law-of-thermodynamics-restated", "15-5-applications-of-thermodynamics-heat-pumps-and-refrigerators"][s.mode];
  return labs[active].source;
}

function render() {
  const s = states[active], o = model();
  scene.innerHTML = svg(o.scene, "Установка. " + labs[active].title);
  chart.innerHTML = svg(o.chart, "График. " + labs[active].title);
  article.querySelector(".thermo-readings").innerHTML = o.values.map(([name, value]) =>
    "<div><dt>" + name + "</dt><dd>" + String(value) + "</dd></div>").join("");
  article.querySelector(".thermo-caption").textContent = o.caption;
  article.querySelector(".thermo-answer").textContent = o.answer;
  const math = formulas[active](s);
  const mathRegion = article.querySelector(".thermo-formulas");
  mathRegion.hidden = math.length === 0;
  mathRegion.innerHTML = math.map(m => '<math display="block">' + m + '</math>').join("");
  article.querySelector(".thermo-formula-note").hidden = !(active === 8 && s.step > 0);
  const ref = reference(s);
  const link = article.querySelector(".thermo-openstax");
  link.href = "https://openstax.org/books/college-physics-2e/pages/" + ref;
  link.textContent = "OpenStax · § " + ref.split("-").slice(0, 2).join(".");
  article.querySelector(".thermo-humidity-links").hidden = active !== 4;
  for (const { element, control } of inactiveControls) {
    const { key, options, unit } = control;
    element.hidden = !relevant(key, s);
    if (options) {
      for (const input of element.querySelectorAll("input")) input.checked = Number(input.value) === s[key];
    } else {
      const input = element.querySelector("input");
      input.value = s[key];
      element.querySelector("output").value = (fmt(s[key], 3) + " " + unit).trim();
    }
  }
}

function makeControls() {
  inactiveControls = labs[active].controls.map(control => {
    const { key, name, options, min, max, step } = control;
    const element = document.createElement(options ? "fieldset" : "div");
    if (options) {
      element.className = "lab-options";
      element.innerHTML = "<legend>" + name + "</legend>" + options.map((option, i) =>
        '<label><input type="radio" name="' + key + '" data-key="' + key + '" value="' + i + '"><span>' + option + '</span></label>').join("");
    } else {
      element.className = "sim-slider";
      const id = "thermo-setting-" + key;
      element.innerHTML = '<label for="' + id + '">' + name + '</label><output for="' + id + '"></output><input type="range" id="' + id +
        '" data-key="' + key + '" min="' + min + '" max="' + max + '" step="' + step + '">';
    }
    return { element, control };
  });
  controls.replaceChildren(...inactiveControls.map(item => item.element));
}

function activate(scroll) {
  const slug = location.hash.slice(1);
  const index = routes.indexOf(slug);
  const next = index === -1 ? 3 : index;
  if (active !== next) {
    active = next;
    const lab = labs[active];
    title.textContent = lab.title;
    question.querySelector("summary").textContent = lab.question;
    question.open = false;
    for (const tab of tabs) {
      if (tab.hash === "#" + routes[active]) tab.setAttribute("aria-current", "true");
      else tab.removeAttribute("aria-current");
    }
    makeControls();
    render();
  }
  if (scroll && index !== -1) {
    title.focus({ preventScroll: true });
    article.scrollIntoView({ behavior: motion.matches ? "instant" : "smooth" });
  }
}

controls.addEventListener("input", event => {
  if (!event.target.dataset.key) return;
  states[active][event.target.dataset.key] = Number(event.target.value);
  render();
});
article.querySelector(".thermo-reset").addEventListener("click", () => {
  states[active] = initial(labs[active]);
  render();
});
window.addEventListener("hashchange", () => activate(true));
for (const tab of tabs) tab.addEventListener("click", () => {
  if (location.hash === tab.hash) activate(true);
});
let animatedSceneVisible = false;
new IntersectionObserver(([entry]) => { animatedSceneVisible = entry.isIntersecting; }).observe(scene);
setInterval(() => {
  if (active !== 2 || !animatedSceneVisible || motion.matches || document.hidden) return;
  const o = labs[active].model(states[active], performance.now() / 1000);
  scene.innerHTML = svg(o.scene, "Движение молекул в жёстком сосуде");
}, 100);
activate(false);
