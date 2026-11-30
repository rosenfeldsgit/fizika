"use strict";

const byId = (id) => document.getElementById(id);

const slogan = byId("slogan-word");
const sloganWords = ["понять", "увидеть", "почувствовать"];
const sloganColors = ["#6493ff", "#ff8a26", "#a96bff"];
const quietMotion = matchMedia("(prefers-reduced-motion: reduce)");
let sloganIndex = 0;
let sloganTimer;

function scheduleSlogan() {
  clearInterval(sloganTimer);
  if (quietMotion.matches || document.hidden) return;
  sloganTimer = setInterval(() => {
    sloganIndex = (sloganIndex + 1) % sloganWords.length;
    slogan.textContent = sloganWords[sloganIndex];
    slogan.parentElement.style.setProperty("--word-accent", sloganColors[sloganIndex]);
    slogan.animate([{ opacity: 0, transform: "translateY(.16em)" }, { opacity: 1, transform: "none" }], {
      duration: 280, easing: "ease-out",
    });
  }, 3400);
}

quietMotion.addEventListener("change", scheduleSlogan);
document.addEventListener("visibilitychange", scheduleSlogan);
scheduleSlogan();

const canvas = byId("wave-canvas");
const context = canvas.getContext("2d");
const waveColors = ["#2110ef", "#003dff", "#006bff", "#00bfff", "#6900ff", "#ab00ff", "#f400bb", "#ff0040", "#ff3100", "#ff721c"];

if (context) {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const points = [];
  for (let ring = 0; ring < 47; ring++) {
    const v = ring / 46 * 2 * Math.PI;
    for (let step = 0; step < 160; step++) {
      const u = step / 160 * 2 * Math.PI;
      const lit = .44 + .34 * Math.sin(u + 1.15) + .20 * Math.cos(v - u * .75) + .11 * Math.sin(3 * u + v * 2);
      points.push({ u, v, tone: Math.max(0, Math.min(9, Math.floor(lit * 10))) });
    }
  }

  function drawWave(phase = 0) {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const pixelRatio = Math.min(devicePixelRatio, 2);
    const pixelsWide = Math.round(width * pixelRatio);
    const pixelsTall = Math.round(height * pixelRatio);
    if (canvas.width !== pixelsWide || canvas.height !== pixelsTall) {
      canvas.width = pixelsWide;
      canvas.height = pixelsTall;
    }
    const scale = Math.min(width / 671, height / 510);
    context.setTransform(pixelRatio * scale, 0, 0, pixelRatio * scale, pixelsWide / 2, pixelsTall / 2);
    context.clearRect(-width / (2 * scale), -height / (2 * scale), width / scale, height / scale);
    const groups = waveColors.map(() => new Path2D());
    for (const { u, v, tone } of points) {
      const radius = 235 + 75 * Math.cos(v) + 29 * Math.sin(3 * u + v + phase);
      const x0 = radius * Math.cos(u);
      const y0 = .66 * radius * Math.sin(u) + 72 * Math.sin(v) + 48 * Math.sin(2 * u + v * .55 + phase);
      const x = .93 * x0 + .37 * y0;
      const y = -.37 * x0 + .93 * y0;
      groups[tone].moveTo(x, y);
      groups[tone].lineTo(x + .27, y);
    }
    context.lineCap = "round";
    for (const [index, path] of groups.entries()) {
      context.strokeStyle = waveColors[index];
      context.lineWidth = 1.15 + index * .13;
      context.stroke(path);
    }
  }

  let animation = 0;
  let visible = false;
  let lastDraw = 0;
  function tick(now) {
    if (now - lastDraw > 48) {
      drawWave(Math.sin(now / 2600) * .36);
      lastDraw = now;
    }
    animation = requestAnimationFrame(tick);
  }

  function updateMotion() {
    cancelAnimationFrame(animation);
    if (visible && !reducedMotion.matches && !document.hidden) {
      animation = requestAnimationFrame(tick);
    } else if (reducedMotion.matches) {
      drawWave();
    }
  }

  new ResizeObserver(() => drawWave()).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updateMotion();
  }).observe(canvas);
  reducedMotion.addEventListener("change", updateMotion);
  document.addEventListener("visibilitychange", updateMotion);
  drawWave();
}
