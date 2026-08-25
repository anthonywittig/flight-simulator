// HUD: reads aircraft state and writes it into the DOM overlay.

const el = {
  speed: document.getElementById('speed'),
  altitude: document.getElementById('altitude'),
  heading: document.getElementById('heading'),
  vspeed: document.getElementById('vspeed'),
  throttleFill: document.getElementById('throttle-fill'),
  throttlePct: document.getElementById('throttle-pct'),
  hits: document.getElementById('hits'),
  hitsTaken: document.getElementById('hits-taken'),
  windscreen: document.getElementById('windscreen'),
  stall: document.getElementById('stall-warning'),
  traffic: document.getElementById('traffic-warning'),
  message: document.getElementById('center-message'),
  help: document.getElementById('help'),
};

let messageTimer = null;

export function updateHUD(aircraft, controls, groundHeight, nearestTraffic = Infinity, hits = 0, hitsTaken = 0) {
  el.speed.textContent = Math.round(aircraft.speed * 3.6);
  el.altitude.textContent = Math.round(Math.max(0, aircraft.position.y - groundHeight));
  el.heading.textContent = Math.round(aircraft.heading);
  const vs = aircraft.velocity.y;
  el.vspeed.textContent = (vs >= 0 ? '+' : '') + vs.toFixed(1);
  const pct = Math.round(controls.throttle * 100);
  el.throttleFill.style.width = `${pct}%`;
  el.throttlePct.textContent = `${pct}%`;
  el.stall.classList.toggle('visible', aircraft.stalling && !aircraft.crashed);
  el.traffic.classList.toggle('visible',
    !aircraft.crashed && !aircraft.onGround && nearestTraffic < 300);
  el.hits.textContent = hits;
  el.hitsTaken.textContent = hitsTaken;
}

export function showMessage(title, subtitle = '', durationMs = 0) {
  el.message.innerHTML = `${title}${subtitle ? `<span class="sub">${subtitle}</span>` : ''}`;
  el.message.classList.add('visible');
  if (messageTimer) clearTimeout(messageTimer);
  messageTimer = null;
  if (durationMs > 0) {
    messageTimer = setTimeout(() => el.message.classList.remove('visible'), durationMs);
  }
}

export function hideMessage() {
  if (messageTimer) clearTimeout(messageTimer);
  messageTimer = null;
  el.message.classList.remove('visible');
}

export function toggleHelp() {
  el.help.classList.toggle('hidden');
}

// --- Windscreen paint (visible in cockpit view) ----------------------------

const MAX_WINDSCREEN_SPLATS = 12;

export function addWindscreenSplat(colorHex) {
  const s = document.createElement('div');
  s.className = 'wsplat';
  const size = 60 + Math.random() * 110;
  s.style.width = `${size}px`;
  s.style.height = `${size * (0.7 + Math.random() * 0.5)}px`;
  s.style.left = `${5 + Math.random() * 85}%`;
  s.style.top = `${5 + Math.random() * 80}%`;
  // Irregular blob outline.
  s.style.borderRadius = `${40 + Math.random() * 40}% ${40 + Math.random() * 40}% ${40 + Math.random() * 40}% ${40 + Math.random() * 40}% / ${40 + Math.random() * 40}% ${40 + Math.random() * 40}% ${40 + Math.random() * 40}% ${40 + Math.random() * 40}%`;
  const c = `#${colorHex.toString(16).padStart(6, '0')}`;
  s.style.background = `radial-gradient(circle at 40% 40%, ${c} 55%, transparent 75%)`;
  s.style.transform = `rotate(${Math.random() * 360}deg)`;
  el.windscreen.appendChild(s);
  while (el.windscreen.children.length > MAX_WINDSCREEN_SPLATS) {
    el.windscreen.removeChild(el.windscreen.firstChild);
  }
}

export function clearWindscreen() {
  el.windscreen.innerHTML = '';
}

export function setWindscreenVisible(visible) {
  el.windscreen.classList.toggle('visible', visible);
}
