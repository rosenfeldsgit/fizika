const volume = document.querySelector("#gas-volume");
const temperature = document.querySelector("#gas-temperature");
const volumeLabel = document.querySelector("#gas-volume-value");
const temperatureLabel = document.querySelector("#gas-temperature-value");
const pressureLabel = document.querySelector("#gas-pressure");
const energyLabel = document.querySelector("#gas-energy");
const piston = document.querySelector("#gas-piston");
const fill = document.querySelector("#gas-fill");
const handle = document.querySelector("#gas-handle");
const curve = document.querySelector("#gas-curve");
const point = document.querySelector("#gas-point");
const options = document.querySelector(".thermo-chart-options");
const grid = document.querySelector("#gas-grid");
const xTicks = document.querySelector("#gas-x-ticks");
const yTicks = document.querySelector("#gas-y-ticks");
const xUnit = document.querySelector("#gas-x-unit");
const yUnit = document.querySelector("#gas-y-unit");
const chartTitle = document.querySelector("#gas-chart-title");
const fixedCondition = document.querySelector("#gas-fixed-condition");
const vessel = document.querySelector(".thermo-vessel");
const particleLayer = document.querySelector("#gas-particles");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const decimal = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 1 });
const energyFormat = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 });
const R = 8.314462618;
const moles = 1;
const volumeLimits = [Number(volume.min), Number(volume.max)];
const temperatureLimits = [Number(temperature.min), Number(temperature.max)];
const pressureKPa = (liters, kelvin) => moles * R * kelvin / liters;
const svgNS = "http://www.w3.org/2000/svg";
const graphs = {
  pv: {
    title: "Давление газа в зависимости от объёма", xUnit: "V, л", yUnit: "p, кПа",
    limits: volumeLimits, ticks: [5, 10, 15, 20],
    fixed: kelvin => "Температура постоянна: " + decimal.format(kelvin) + " К.",
    state: (liters, kelvin) => [kelvin, liters, x => pressureKPa(x, kelvin), 1000],
  },
  vt: {
    title: "Объём газа в зависимости от температуры", xUnit: "T, К", yUnit: "V, л",
    limits: temperatureLimits, ticks: [200, 300, 400, 500, 600],
    fixed: pressure => "Давление постоянно: " + decimal.format(pressure) + " кПа.",
    state(liters, kelvin) {
      const pressure = pressureKPa(liters, kelvin);
      const relation = x => moles * R * x / pressure;
      const max = 20 * Math.ceil(relation(temperatureLimits[1]) / 20 - 1e-9);
      return [pressure, kelvin, relation, max];
    },
  },
  pt: {
    title: "Давление газа в зависимости от температуры", xUnit: "T, К", yUnit: "p, кПа",
    limits: temperatureLimits, ticks: [200, 300, 400, 500, 600],
    fixed: liters => "Объём постоянен: " + decimal.format(liters) + " л.",
    state: (liters, kelvin) => [liters, kelvin, x => pressureKPa(liters, x), 1000],
  },
};
const reflect = phase => 1 - Math.abs(((phase % 2 + 2) % 2) - 1);
const scatter = seed => {
  const value = Math.sin(seed * 127.1) * 43758.5453;
  return value - Math.floor(value);
};
const particles = Array.from({ length: 26 }, (_, index) => {
  const dot = document.createElementNS(svgNS, "circle");
  dot.setAttribute("r", index % 4 === 0 ? "2.8" : "2.2");
  particleLayer.append(dot);
  return {
    dot,
    startX: scatter(index + 1),
    startY: scatter(index + 31),
    velocityX: 0.16 + (index % 7) * 0.038,
    velocityY: 0.36 + (index % 5) * 0.11,
  };
});

let time = 0;
let previousFrame;
let frame = 0;
let visible = false;
let gasTop;
let speed;
let graphMode = options.querySelector(":checked").value;
let plottedCurve;
let plottedAxes;

function tick(x, y, value) {
  const text = document.createElementNS(svgNS, "text");
  text.setAttribute("x", x);
  text.setAttribute("y", y);
  text.textContent = value;
  return text;
}

function drawGraph(liters, kelvin) {
  const graph = graphs[graphMode];
  const [fixed, currentX, relation, max] = graph.state(liters, kelvin);
  const [minX, maxX] = graph.limits;
  const x = value => 48 + 244 * (value - minX) / (maxX - minX);
  const y = value => 169 - 148 * value / max;

  const axesKey = graphMode + "/" + max;
  if (plottedAxes !== axesKey) {
    plottedAxes = axesKey;
    const horizontalTicks = [0, max / 4, max / 2, 3 * max / 4, max];
    xTicks.replaceChildren(...graph.ticks.map(value => tick(x(value), 187, value)));
    yTicks.replaceChildren(...horizontalTicks.map(value => tick(42, y(value) + 4, value)));
    const verticalLines = graph.ticks.slice(1).map(value => "M" + x(value) + " 21V169");
    const horizontalLines = horizontalTicks.slice(1).map(value => "M48 " + y(value) + "H292");
    grid.setAttribute("d", [...verticalLines, ...horizontalLines].join(" "));
    xUnit.textContent = graph.xUnit;
    yUnit.textContent = graph.yUnit;
    chartTitle.textContent = graph.title;
  }

  const curveKey = graphMode + "/" + fixed;
  if (plottedCurve !== curveKey) {
    plottedCurve = curveKey;
    const segments = graphMode === "pv" ? 60 : 1;
    const commands = Array.from({ length: segments + 1 }, (_, index) => {
      const value = minX + (maxX - minX) * index / segments;
      return (index ? "L" : "M") + x(value).toFixed(2) + " " + y(relation(value)).toFixed(2);
    });
    curve.setAttribute("d", commands.join(" "));
    fixedCondition.textContent = graph.fixed(fixed);
  }
  point.setAttribute("cx", x(currentX));
  point.setAttribute("cy", y(relation(currentX)));
}

function drawParticles() {
  const height = 153 - gasTop;
  for (const particle of particles) {
    particle.dot.setAttribute("cx", 81 + 158 * reflect(particle.startX + particle.velocityX * time));
    const phaseY = particle.startY + particle.velocityY * time * 55 / height;
    particle.dot.setAttribute("cy", gasTop + height * reflect(phaseY));
  }
}

function render() {
  const liters = volume.valueAsNumber;
  const kelvin = temperature.valueAsNumber;
  const pressure = pressureKPa(liters, kelvin);
  speed = Math.sqrt(kelvin / 300);
  gasTop = 158 - 5.5 * liters;
  piston.setAttribute("y", gasTop - 9);
  fill.setAttribute("y", gasTop);
  fill.setAttribute("height", 158 - gasTop);
  handle.setAttribute("d", "M143 15h34m-17 0V" + (gasTop - 8));
  volumeLabel.value = decimal.format(liters) + " л";
  temperatureLabel.value = decimal.format(kelvin) + " К";
  volume.setAttribute("aria-valuetext", volumeLabel.value);
  temperature.setAttribute("aria-valuetext", temperatureLabel.value);
  pressureLabel.textContent = decimal.format(pressure) + " кПа";
  energyLabel.textContent = energyFormat.format(1.5 * moles * R * kelvin / 1000) + " кДж";

  drawGraph(liters, kelvin);
  drawParticles();
}

function animate(now) {
  if (previousFrame !== undefined) time += Math.min(0.05, (now - previousFrame) / 1000) * speed;
  previousFrame = now;
  drawParticles();
  frame = requestAnimationFrame(animate);
}

function syncMotion() {
  if (frame) cancelAnimationFrame(frame);
  frame = 0;
  previousFrame = undefined;
  if (visible && !reducedMotion.matches && !document.hidden) frame = requestAnimationFrame(animate);
}

volume.addEventListener("input", render);
temperature.addEventListener("input", render);
options.addEventListener("change", event => {
  graphMode = event.target.value;
  drawGraph(volume.valueAsNumber, temperature.valueAsNumber);
});
reducedMotion.addEventListener("change", syncMotion);
document.addEventListener("visibilitychange", syncMotion);
render();
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  syncMotion();
}).observe(vessel);

