/** 1. Creates the initial 3D physics & position state for a single bubble element */
function createBubbleState(el, index, total, stage, config) {
  const w = el.offsetWidth || 100;
  const h = el.offsetHeight || 100;

  const cols = Math.ceil(Math.sqrt(total * (stage.clientWidth / Math.max(1, stage.clientHeight))));
  const rows = Math.ceil(total / Math.max(1, cols));
  const cellW = stage.clientWidth / Math.max(1, cols);
  const cellH = stage.clientHeight / Math.max(1, rows);

  const depth = Math.random();
  const depthScale = 0.55 + depth * 0.6;
  const rX = (w * depthScale) / 2 + config.edgePadding;
  const rY = (h * depthScale) / 2 + config.edgePadding;

  const col = index % cols;
  const row = Math.floor(index / cols);
  const startX = (col + 0.5) * cellW + (Math.random() - 0.5) * (cellW * 0.5);
  const startY = (row + 0.5) * cellH + (Math.random() - 0.5) * (cellH * 0.5);

  const state = {
    el,
    w,
    h,
    cx: Math.max(rX, Math.min(stage.clientWidth - rX, startX)),
    cy: Math.max(rY, Math.min(stage.clientHeight - rY, startY)),
    depth,
    angle: (index / total) * Math.PI * 2 + Math.random(),
    turnRate: (Math.random() - 0.5) * 0.008,
    speed: config.baseSpeed * (0.75 + Math.random() * 0.5),
    vd: (Math.random() - 0.5) * 0.0015,
    hovered: false,
    status: 'visible', // 'visible' | 'pop-wait' | 'hidden' | 'appear-wait'
    actionAt: 0,
    currentScale: depthScale
  };

  el.addEventListener('mouseenter', () => {
    if (state.status !== 'visible') return;
    state.hovered = true;
    el.classList.add('is-hovered');
  });

  el.addEventListener('mouseleave', () => {
    state.hovered = false;
    el.classList.remove('is-hovered');
  });

  return state;
}


/** 2. Spawns the shockwave ring and 6 soap droplets when a bubble pops */
function spawnPopEffect(stage, cx, cy, size) {
  const ring = document.createElement('div');

  ring.className = 'bubble-pop-ring';
  ring.style.left = `${cx}px`;
  ring.style.top = `${cy}px`;
  ring.style.width = `${size}px`;
  ring.style.height = `${size}px`;

  stage.appendChild(ring);
  setTimeout(() => ring.remove(), 750);

  for (let i = 0; i < 6; i++) {
    const drop = document.createElement('div');
    drop.className = 'bubble-droplet';
    const angle = (Math.PI * 2 * i) / 6 + (Math.random() - 0.5) * 0.5;
    const dist = size * (0.55 + Math.random() * 0.45);

    drop.style.left = `${cx}px`;
    drop.style.top = `${cy}px`;
    drop.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
    drop.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);

    stage.appendChild(drop);
    setTimeout(() => drop.remove(), 800);
  }
}

/** 3. Advances a bubble's 3D movement, wall bounces, and scale interpolation by one frame */
function updateBubblePhysics(b, stageW, stageH, edgePadding) {
  const depthScale = 0.55 + b.depth * 0.6;
  const targetScale = b.hovered ? 1.55 : depthScale;
  b.currentScale += (targetScale - b.currentScale) * 0.06;

  if (b.hovered) return;

  const halfW = (b.w * b.currentScale) / 2 + edgePadding;
  const halfH = (b.h * b.currentScale) / 2 + edgePadding;

  b.turnRate += (Math.random() - 0.5) * 0.0006;
  b.turnRate = Math.max(-0.008, Math.min(0.008, b.turnRate));
  b.angle += b.turnRate;

  const vx = Math.cos(b.angle) * b.speed;
  const vy = Math.sin(b.angle) * b.speed;

  b.cx += vx;
  b.cy += vy;
  b.depth += b.vd;

  if (b.depth <= 0) { b.depth = 0; b.vd = Math.abs(b.vd); }
  if (b.depth >= 1) { b.depth = 1; b.vd = -Math.abs(b.vd); }

  if (b.cx <= halfW) {
    b.cx = halfW;
    b.angle = Math.atan2(vy, Math.abs(vx));
  } else if (b.cx >= stageW - halfW) {
    b.cx = Math.max(halfW, stageW - halfW);
    b.angle = Math.atan2(vy, -Math.abs(vx));
  }

  if (b.cy <= halfH) {
    b.cy = halfH;
    b.angle = Math.atan2(Math.abs(vy), vx);
  } else if (b.cy >= stageH - halfH) {
    b.cy = Math.max(halfH, stageH - halfH);
    b.angle = Math.atan2(-Math.abs(vy), vx);
  }
}


/** 4. Applies calculated transform, depth opacity, z-index, and blur to the DOM element */
function renderBubble(b) {
  if (!b.hovered) {
    b.el.style.zIndex = Math.round(b.depth * 100);
    b.el.style.opacity = (0.45 + b.depth * 0.55).toFixed(2);

    const blurPx = b.depth < 0.35 ? ((0.35 - b.depth) * 3.5).toFixed(1) : 0;
    b.el.style.filter = blurPx > 0 ? `blur(${blurPx}px)` : 'none';
  }

  const x = b.cx - b.w / 2;
  const y = b.cy - b.h / 2;
  b.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${b.currentScale.toFixed(3)})`;
}


/** 5. Handles category filter clicks and schedules staggered pop/inflate transitions */
function setupFilterButtons(filterButtons, bubbles) {
  filterButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();

      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = (btn.dataset.filter || btn.getAttribute('href').replace('#', '')).toLowerCase();
      const now = performance.now();

      bubbles.forEach(b => {
        const matches = filter === 'all' || b.el.dataset.category === filter;

        if (!matches && (b.status === 'visible' || b.status === 'appear-wait')) {
          if (b.status === 'appear-wait') {
            b.status = 'hidden';
          } else {
            b.status = 'pop-wait';
            b.actionAt = now + 80 + Math.random() * 570;
          }
        } else if (matches && (b.status === 'hidden' || b.status === 'pop-wait')) {
          if (b.status === 'pop-wait') {
            b.status = 'visible';
        } else {
            b.status = 'appear-wait';
            b.actionAt = now + 320 + Math.random() * 330;
          }
        }
      });
    });
  });
}


/** 6. Main entry point: initializes bubbles, filter tabs, and 60fps loop */
function initSkillsSection() {
  const stage = document.querySelector('#skills .bubbles-cluster');
  const bubbleEls = Array.from(document.querySelectorAll('#skills .skill-bubble'));
  const filterButtons = document.querySelectorAll('#skills .nav-btn');

  if (!stage || !bubbleEls.length) return;

  const config = { edgePadding: 1, baseSpeed: 0.28 };
  const bubbles = bubbleEls.map((el, i) => createBubbleState(el, i, bubbleEls.length, stage, config));
  let isPaused = false;

  setupFilterButtons(filterButtons, bubbles);
  playPauseBubbles(stage, (paused) => {
    isPaused = paused;
  });

  function animate(now) {
    const stageW = stage.clientWidth;
    const stageH = stage.clientHeight;

    bubbles.forEach(b => {
      if (b.status === 'pop-wait' && now >= b.actionAt) {
        spawnPopEffect(stage, b.cx, b.cy, b.w * b.currentScale);
        b.status = 'hidden';
        b.hovered = false;
        b.el.classList.remove('is-hovered');
        b.el.style.pointerEvents = 'none';
        b.el.style.opacity = '0';
        b.currentScale = 0;
      }
      else if (b.status === 'appear-wait' && now >= b.actionAt) {
        b.status = 'visible';
        b.currentScale = 0.02;
        b.el.style.pointerEvents = 'auto';
      }

      if (b.status === 'hidden' || b.status === 'appear-wait') {
        b.el.style.opacity = '0';
        b.el.style.transform = `translate3d(${(b.cx - b.w / 2).toFixed(1)}px, ${(b.cy - b.h / 2).toFixed(1)}px, 0) scale(0)`;
        return;
      }

      if (!isPaused) {
        updateBubblePhysics(b, stageW, stageH, config.edgePadding);
      } else {
        //still allowing bubbles hover effect when is paused
        const depthScale = 0.55 + b.depth * 0.6;
        const targetScale = b.hovered ? 1.55 : depthScale;

        b.currentScale += (targetScale - b.currentScale) * 0.08;
      }
      renderBubble(b);
    });
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
}


/**
 * Accessible Play/Pause Toggle for Floating Skill Bubbles
 * @param {string} btnId - ID of the toggle button (default: 'toggleBubblesBtn')
 * @param {string} stageSelector - Selector for the bubble container (default: '.skills-stage')
 */
function playPauseBubbles(stage, onToggle) {
  const toggleBtn = document.getElementById('pauseBubblesBtn');
  if (!toggleBtn || !stage) return;

  const icon = toggleBtn.querySelector('i');
  const label = toggleBtn.querySelector('span');
  let paused = false;

  const setPausedState = (nextPaused) => {
    paused = nextPaused;
    stage.classList.toggle('is-paused', paused);
    toggleBtn.setAttribute('aria-pressed', String(paused));
    toggleBtn.setAttribute('aria-label', paused ? 'Play floating skill bubbles' : 'Pause floating skill bubbles');
    toggleBtn.title = paused ? 'Play animation' : 'Pause animation';

    if (icon) { icon.className = paused ? 'bi bi-play-fill' : 'bi bi-pause-fill'; }
    if (label) { label.textContent = paused ? 'Play' : 'Pause'; }

    onToggle(paused);
  };

  // Respect OS/Browser "Reduce Motion" accessibility preference automatically
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setPausedState(true); }

  toggleBtn.addEventListener('click', () => setPausedState(!paused));
}

document.addEventListener('DOMContentLoaded', initSkillsSection, playPauseBubbles);
