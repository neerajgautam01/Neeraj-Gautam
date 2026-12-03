import { initScene } from './scene.js';
import { initBurger } from './burger.js';
import { initUI, hideLoader } from './ui.js';

initUI();

const canvas = document.getElementById('scene');
let started = null;
try {
  started = canvas ? initScene(canvas, { onReady: () => setTimeout(hideLoader, 200) }) : null;
} catch (err) {
  console.warn('3D scene unavailable, showing static fallback.', err);
}
if (!started) {
  document.documentElement.classList.add('no-webgl');
  hideLoader();
}

const stage = document.querySelector('.burger-stage');
if (stage) {
  try {
    const ok = initBurger(stage, Array.from(document.querySelectorAll('.burger-label')));
    if (!ok) stage.classList.add('no-webgl-burger');
  } catch (err) {
    stage.classList.add('no-webgl-burger');
  }
}
setTimeout(hideLoader, 3500);
