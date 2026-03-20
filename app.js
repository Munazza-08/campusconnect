// ─── CONSTANTS ───────────────────────────────────────
const catClass = { Tech: 'cat-tech', Cultural: 'cat-cultural', Sports: 'cat-sports', Seminar: 'cat-seminar' };
const catIcon  = { Tech: '⚡', Cultural: '🎭', Sports: '🏆', Seminar: '📚' };

// ─── STATE ───────────────────────────────────────────
let allEvents     = [];
let currentFilter = 'all';
let mapInstance   = null;
let routeLayer    = null;
let userMarker    = null;
let userLat       = null;
let userLng       = null;
let activeEvent   = null;

// ─── LOAD EVENTS FROM JSON ───────────────────────────
async function loadEvents() {
  try {
    const res  = await fetch('./data/events.json');
    allEvents  = await res.json();
    renderEvents(allEvents);
    document.getElementById('stat-total').textContent = allEvents.length;
    document.getElementById('stat-today').textContent = allEvents.filter(e => e.date === 'Today').length;
  } catch (err) {
    console.error('Failed to load events:', err);
    document.getElementById('events-grid').innerHTML =
      '<p style="color:var(--muted);padding:2rem">Could not load events. Make sure events.json exists in the data/ folder.</p>';
  }
}

// ─── RENDER EVENTS ───────────────────────────────────
function renderEvents(list) {
  const grid = document.getElementById('events-grid');
  const noR  = document.getElementById('no-results');
  const cnt  = document.getElementById('event-count');

  if (!list.length) {
    grid.innerHTML = '';
    noR.style.display = 'block';
    cnt.textContent = '0 events';
    return;
  }

  noR.style.display = 'none';
  cnt.textContent = list.length + ' event' + (list.length !== 1 ? 's' : '');

  grid.innerHTML = list.map((e, i) => `
    <div class="event-card" style="animation-delay:${i * 0.06}s" onclick="openModal(${e.id})">
      <div class="card-category ${catClass[e.category]}">${catIcon[e.category]} ${e.category}</div>
      <div class="card-title">${e.name}</div>
      <div class="card-desc">${e.desc}</div>
      <div class="card-meta">
        <div class="meta-row">
          <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
            <circle cx="12" cy="11" r="3"/>
          </svg>
          ${e.venue}
        </div>
        <div class="meta-row">
          <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>
          </svg>
          ${e.time}
        </div>
        <div class="meta-row">
          <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
            <line x1="16" y1="2" x2="16" y2="6"/>
            <line x1="8" y1="2" x2="8" y2="6"/>
            <line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
          ${e.date}
        </div>
      </div>
      <div class="card-actions">
        <button class="btn btn-primary" onclick="event.stopPropagation(); openModal(${e.id})">
          <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <path d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"/>
          </svg>
          Navigate
        </button>
        <button class="btn btn-ghost" onclick="event.stopPropagation(); remind(${e.id})">🔔</button>
      </div>
    </div>
  `).join('');
}

// ─── SEARCH & FILTER ─────────────────────────────────
function filterEvents() {
  const q = document.getElementById('search').value.toLowerCase().trim();
  let list = allEvents;

  if (currentFilter !== 'all') {
    list = list.filter(e => e.category === currentFilter);
  }

  if (q) {
    list = list.filter(e =>
      e.name.toLowerCase().includes(q)     ||
      e.venue.toLowerCase().includes(q)    ||
      e.category.toLowerCase().includes(q) ||
      e.desc.toLowerCase().includes(q)
    );
  }

  renderEvents(list);
}

function setFilter(cat, btn) {
  currentFilter = cat;
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  filterEvents();
}
// ─── SCHEDULE FILTER ─────────────────────────────────

// document.addEventListener("DOMContentLoaded", () => {
//   const dateSelect = document.getElementById("schedule-date");
//   const timeSelect = document.getElementById("schedule-time");

//   if(dateSelect && timeSelect){
//     dateSelect.addEventListener("change", showSchedule);
//     timeSelect.addEventListener("change", showSchedule);
//   }
// });

// function getTimeSlot(timeStr){
//   const hour = parseInt(timeStr.split(":")[0]);

//   if(hour < 12) return "morning";
//   if(hour < 17) return "afternoon";
//   return "evening";
// }

// function showSchedule(){

//   const date = document.getElementById("schedule-date").value;
//   const time = document.getElementById("schedule-time").value;

//   const container = document.getElementById("schedule-events");

//   if(!date || !time){
//     container.innerHTML = "";
//     return;
//   }

//   const filtered = allEvents.filter(ev => {
//     const slot = getTimeSlot(ev.time);
//     return ev.date === date && slot === time;
//   });

//   if(!filtered.length){
//     container.innerHTML = "<p style='opacity:0.7'>No events for this time</p>";
//     return;
//   }

//   container.innerHTML = filtered.map(e => `
//     <div class="event-card" onclick="openModal(${e.id})">
//       <div class="card-category ${catClass[e.category]}">${catIcon[e.category]} ${e.category}</div>
//       <div class="card-title">${e.name}</div>
//       <div class="card-desc">${e.desc}</div>

//       <div class="card-meta">
//         <div class="meta-row">📍 ${e.venue}</div>
//         <div class="meta-row">⏰ ${e.time}</div>
//       </div>
//     </div>
//   `).join("");
// }
// ─── MAP MODAL ───────────────────────────────────────
function openModal(id) {
  const ev = allEvents.find(e => e.id === id);
  if (!ev) return;
  activeEvent = ev;

  document.getElementById('modal-title').textContent    = ev.name;
  document.getElementById('modal-subtitle').textContent = '📍 ' + ev.venue;
  document.getElementById('eta-bar').style.display      = 'none';
  document.getElementById('directions-panel').style.display = 'none';

  document.getElementById('venue-info').innerHTML = `
    <strong>📍 ${ev.venue}</strong><br>
    ${ev.landmark}<br><br>
    <strong>⏰ ${ev.time}</strong> · ${ev.date}<br>
    <strong>${catIcon[ev.category]} ${ev.name}</strong>
  `;

  document.getElementById('modal').classList.add('open');

  setTimeout(() => {
    if (mapInstance) { mapInstance.remove(); mapInstance = null; }

    mapInstance = L.map('map', { zoomControl: true }).setView([ev.lat, ev.lng], 17);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://openstreetmap.org">OpenStreetMap</a>'
    }).addTo(mapInstance);

    // Venue marker (colored pin with emoji)
    const color = ev.category === 'Tech'     ? '#4d8ef5'
                : ev.category === 'Cultural' ? '#e84d6a'
                : ev.category === 'Sports'   ? '#3dd68c'
                : '#f5c842';

    const venueIcon = L.divIcon({
      html: `
        <div style="position:relative">
          <div style="background:${color};width:36px;height:36px;border-radius:50% 50% 50% 0;
               transform:rotate(-45deg);border:3px solid white;box-shadow:0 4px 16px rgba(0,0,0,0.5)"></div>
          <div style="position:absolute;top:7px;left:7px;transform:rotate(45deg);font-size:14px">
            ${catIcon[ev.category]}
          </div>
        </div>`,
      iconSize: [36, 36],
      iconAnchor: [18, 36],
      className: ''
    });

    L.marker([ev.lat, ev.lng], { icon: venueIcon })
      .addTo(mapInstance)
      .bindPopup(`<b style="font-family:sans-serif">${ev.name}</b><br>
                  <span style="font-size:12px;color:#888">${ev.venue}</span>`)
      .openPopup();

    mapInstance.invalidateSize();
    startLocationWatch();
  }, 200);
}

// ─── LOCATION ────────────────────────────────────────
function startLocationWatch() {
  setLocStatus('detecting');

  if (!navigator.geolocation) {
    setLocStatus('unsupported');
    return;
  }

  // Use cached location if available
  if (userLat && userLng) {
    placeUserAndRoute(userLat, userLng);
    return;
  }

  navigator.geolocation.getCurrentPosition(
    pos => {
      userLat = pos.coords.latitude;
      userLng = pos.coords.longitude;
      placeUserAndRoute(userLat, userLng);
    },
    () => setLocStatus('error'),
    { enableHighAccuracy: true, timeout: 10000 }
  );
}

function retryLocation() {
  setLocStatus('detecting');
  navigator.geolocation.getCurrentPosition(
    pos => {
      userLat = pos.coords.latitude;
      userLng = pos.coords.longitude;
      placeUserAndRoute(userLat, userLng);
    },
    () => setLocStatus('error'),
    { enableHighAccuracy: true, timeout: 10000 }
  );
}

function setLocStatus(state) {
  const bar     = document.getElementById('loc-status');
  const spinner = document.getElementById('loc-spinner');
  const msg     = document.getElementById('loc-msg');
  const retry   = document.getElementById('loc-retry');

  bar.style.display    = 'flex';
  spinner.style.display = state === 'detecting' ? 'block' : 'none';
  retry.style.display   = state === 'error'     ? 'inline-block' : 'none';

  if (state === 'detecting') {
    msg.textContent = 'Detecting your location…';
    bar.style.background   = 'rgba(245,200,66,0.07)';
    bar.style.borderColor  = 'rgba(245,200,66,0.2)';
  } else if (state === 'found') {
    msg.textContent = '✅ Location found — route calculated!';
    bar.style.background   = 'rgba(61,214,140,0.07)';
    bar.style.borderColor  = 'rgba(61,214,140,0.25)';
  } else if (state === 'error') {
    msg.textContent = '⚠️ Could not get location. Using venue map only.';
    bar.style.background   = 'rgba(232,77,106,0.07)';
    bar.style.borderColor  = 'rgba(232,77,106,0.25)';
  } else if (state === 'unsupported') {
    msg.textContent = '⚠️ Geolocation not supported by your browser.';
  }
}

// ─── PLACE USER MARKER & FETCH ROUTE ─────────────────
function placeUserAndRoute(lat, lng) {
  if (!mapInstance || !activeEvent) return;

  if (userMarker) mapInstance.removeLayer(userMarker);

  const userIcon = L.divIcon({
    html: `<div style="width:18px;height:18px;border-radius:50%;background:#f5c842;
            border:3px solid white;
            box-shadow:0 0 0 5px rgba(245,200,66,0.25),0 3px 12px rgba(0,0,0,0.5)"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    className: ''
  });

  userMarker = L.marker([lat, lng], { icon: userIcon })
    .addTo(mapInstance)
    .bindPopup('<b style="font-family:sans-serif">📍 You are here</b>');

  mapInstance.fitBounds(
    [[lat, lng], [activeEvent.lat, activeEvent.lng]],
    { padding: [50, 50] }
  );

  fetchRoute(lat, lng, activeEvent.lat, activeEvent.lng);
}

async function fetchRoute(fromLat, fromLng, toLat, toLng) {
  try {
    const url = `https://router.project-osrm.org/route/v1/foot/` +
                `${fromLng},${fromLat};${toLng},${toLat}` +
                `?overview=full&geometries=geojson&steps=true&annotations=false`;

    const res  = await fetch(url);
    const data = await res.json();

    if (data.code !== 'Ok' || !data.routes.length) throw new Error('No route found');

    const route   = data.routes[0];
    const coords  = route.geometry.coordinates.map(c => [c[1], c[0]]);
    const distM   = route.distance;
    const durSec  = route.duration;
    const steps   = route.legs[0].steps;

    // Draw route line
    if (routeLayer) mapInstance.removeLayer(routeLayer);

    // Shadow (glow effect)
    L.polyline(coords, { color: '#f5c842', weight: 12, opacity: 0.15, lineJoin: 'round' }).addTo(mapInstance);

    routeLayer = L.polyline(coords, {
      color: '#f5c842',
      weight: 5,
      opacity: 0.85,
      lineJoin: 'round',
      lineCap: 'round'
    }).addTo(mapInstance);

    // ── ETA BAR ──
    const distText   = distM < 1000 ? Math.round(distM) + ' m' : (distM / 1000).toFixed(1) + ' km';
    const walkMin    = Math.ceil(durSec / 60);
    const arrival    = new Date();
    arrival.setSeconds(arrival.getSeconds() + durSec);
    const arrivalStr = arrival.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    document.getElementById('eta-time').textContent    = walkMin + ' min';
    document.getElementById('eta-dist').textContent    = distText;
    document.getElementById('eta-arrival').textContent = arrivalStr;
    document.getElementById('eta-bar').style.display   = 'flex';

    // ── TURN-BY-TURN STEPS ──
    const stepItems = steps.map((s, i) => {
      const stepDist = s.distance < 1000
        ? Math.round(s.distance) + ' m'
        : (s.distance / 1000).toFixed(1) + ' km';

      const instruction = s.maneuver.instruction
        || (s.maneuver.type === 'depart'  ? 'Start walking'
          : s.maneuver.type === 'arrive'  ? '🎯 Arrive at venue'
          : s.maneuver.type === 'turn'    ? `Turn ${s.maneuver.modifier}`
          : s.maneuver.type + (s.maneuver.modifier ? ' ' + s.maneuver.modifier : ''));

      return `
        <li class="dir-step">
          <div class="dir-step-num">${i + 1}</div>
          <span>${instruction}</span>
          <span class="dir-step-dist">${stepDist}</span>
        </li>`;
    }).join('');

    document.getElementById('dir-steps').innerHTML             = stepItems;
    document.getElementById('directions-panel').style.display = 'block';

    setLocStatus('found');

  } catch (err) {
    console.warn('Routing failed, using straight line fallback:', err);
    if (routeLayer) mapInstance.removeLayer(routeLayer);
    routeLayer = L.polyline(
      [[userLat, userLng], [activeEvent.lat, activeEvent.lng]],
      { color: '#f5c842', weight: 3, dashArray: '8,6', opacity: 0.7 }
    ).addTo(mapInstance);
    setLocStatus('found');
    showToast('⚠️ Detailed routing unavailable — showing straight line');
  }
}

// ─── HELPERS ─────────────────────────────────────────
function centerMap() {
  if (!mapInstance || !activeEvent) return;
  if (userLat && userLng) {
    mapInstance.fitBounds(
      [[userLat, userLng], [activeEvent.lat, activeEvent.lng]],
      { padding: [50, 50] }
    );
  } else {
    mapInstance.setView([activeEvent.lat, activeEvent.lng], 17);
  }
}

function openGoogleMaps() {
  if (!activeEvent) return;
  const url = userLat && userLng
    ? `https://www.google.com/maps/dir/${userLat},${userLng}/${activeEvent.lat},${activeEvent.lng}/@${activeEvent.lat},${activeEvent.lng},17z/data=!3m1!4b1!4m2!4m1!3e2`
    : `https://www.google.com/maps/search/?api=1&query=${activeEvent.lat},${activeEvent.lng}`;
  window.open(url, '_blank');
}

function closeModal(e) {
  if (e.target === document.getElementById('modal')) closeModalDirect();
}

function closeModalDirect() {
  document.getElementById('modal').classList.remove('open');
}

// ─── TOAST ───────────────────────────────────────────
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}

function remind(id) {
  const ev = allEvents.find(e => e.id === id);
  if (ev) showToast(`🔔 Reminder set for "${ev.name}"`);
}

// ─── INIT ─────────────────────────────────────────────
// Pre-fetch user location in background
if (navigator.geolocation) {
  navigator.geolocation.getCurrentPosition(
    pos => { userLat = pos.coords.latitude; userLng = pos.coords.longitude; },
    () => {}
  );
}

// Load events on page load
document.addEventListener('DOMContentLoaded', loadEvents);
