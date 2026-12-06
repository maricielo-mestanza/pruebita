const STORAGE_KEY = "ecoruta_bookings_v1";

const trips = [
  {
    id: 1,
    origin: "Chorrillos (Av. Huaylas)",
    destination: "Miraflores (Óvalo Gutiérrez)",
    time: "07:20",
    period: "manana",
    seats: 2,
    contribution: "S/ 6.00",
    driver: "Diego Mendoza",
    rating: "4.9 ★ (34 viajes)",
    verified: "Identidad y SOAT verificados",
    pickup: "Paradero Plaza Lima Sur — lado derecho",
    recurrence: "Lun a Vie (recurrente)"
  },
  {
    id: 2,
    origin: "Barranco (Estación Balta)",
    destination: "San Isidro (Av. Javier Prado)",
    time: "08:00",
    period: "manana",
    seats: 1,
    contribution: "S/ 5.00",
    driver: "Valeria Quispe",
    rating: "4.8 ★ (21 viajes)",
    verified: "Identidad y placa verificadas",
    pickup: "Frente a Estación Balta",
    recurrence: "Lun, Mié y Vie"
  },
  {
    id: 3,
    origin: "Miraflores (Parque Kennedy)",
    destination: "Chorrillos (Matellini)",
    time: "18:30",
    period: "tarde",
    seats: 3,
    contribution: "S/ 6.50",
    driver: "Carlos Salazar",
    rating: "5.0 ★ (48 viajes)",
    verified: "Identidad, SOAT y licencia verificados",
    pickup: "Calle Shell cdra. 3",
    recurrence: "Lun a Vie (recurrente)"
  }
];

let bookings = loadBookings();
let selectedTripId = trips[0].id;
let lastStatusMessage = "";

const tripListEl = document.getElementById("tripList");
const resultsCountEl = document.getElementById("resultsCount");
const detailContentEl = document.getElementById("detailContent");
const bookingsListEl = document.getElementById("bookingsList");
const searchFormEl = document.getElementById("searchForm");

function loadBookings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveBookings() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
  } catch {
    // Ignorar si localStorage no está disponible
  }
}

function getFilteredTrips() {
  const origin = document.getElementById("originInput").value.trim().toLowerCase();
  const dest = document.getElementById("destInput").value.trim().toLowerCase();
  const period = document.getElementById("timeFilter").value;

  return trips.filter((t) => {
    const matchOrigin = !origin || t.origin.toLowerCase().includes(origin);
    const matchDest = !dest || t.destination.toLowerCase().includes(dest);
    const matchPeriod = period === "all" || t.period === period;
    return matchOrigin && matchDest && matchPeriod;
  });
}

function renderTrips(list) {
  tripListEl.innerHTML = "";
  resultsCountEl.textContent = `${list.length} ruta(s)`;

  if (list.length === 0) {
    tripListEl.innerHTML = `<div class="panel-box"><p class="detail-empty">No se encontraron rutas con ese filtro. Limpia los campos o cambia la franja horaria.</p></div>`;
    return;
  }

  list.forEach((trip) => {
    const card = document.createElement("article");
    card.className = `trip-card ${trip.id === selectedTripId ? "selected" : ""}`;
    card.innerHTML = `
      <div class="trip-top">
        <div>
          <div class="route-title">${trip.origin} → ${trip.destination}</div>
          <span class="badge-verified">✓ ${trip.verified}</span>
        </div>
        <span class="price-tag">${trip.contribution}</span>
      </div>
      <div class="meta">
        <span>🕒 ${trip.time} (${trip.recurrence})</span>
        <span>💺 ${trip.seats} cupo(s)</span>
        <span>👤 ${trip.driver} (${trip.rating})</span>
      </div>
      <div class="card-actions">
        <button type="button" class="btn btn-secondary" onclick="selectTrip(${trip.id})">Ver detalle</button>
        <button type="button" class="btn btn-primary" ${trip.seats <= 0 ? "disabled" : ""} onclick="requestSeat(${trip.id})">
          ${trip.seats <= 0 ? "Sin cupos" : "Solicitar asiento"}
        </button>
      </div>
    `;
    tripListEl.appendChild(card);
  });
}

function selectTrip(id) {
  selectedTripId = id;
  const trip = trips.find((t) => t.id === id);
  if (!trip) return;

  renderTrips(getFilteredTrips());

  detailContentEl.innerHTML = `
    ${lastStatusMessage ? `<div class="feedback-banner">${lastStatusMessage}</div>` : ""}
    <p class="route-title" style="margin-bottom: 0.35rem;">${trip.origin} → ${trip.destination}</p>
    <p class="badge-verified" style="margin-bottom: 0.65rem;">✓ ${trip.verified}</p>
    <p style="font-size: 0.9rem; margin-bottom: 0.4rem;"><strong>Conductor:</strong> ${trip.driver} (${trip.rating})</p>
    <p style="font-size: 0.9rem; margin-bottom: 0.4rem;"><strong>Salida y recurrencia:</strong> ${trip.time} · ${trip.recurrence}</p>
    <p style="font-size: 0.9rem; margin-bottom: 0.4rem;"><strong>Punto de recojo:</strong> ${trip.pickup}</p>
    <p style="font-size: 0.9rem; margin-bottom: 0.85rem;"><strong>Aporte por asiento:</strong> ${trip.contribution} · <strong>Cupos libres:</strong> ${trip.seats}</p>
    <button type="button" class="btn btn-primary" style="width: 100%;" ${trip.seats <= 0 ? "disabled" : ""} onclick="requestSeat(${trip.id})">
      ${trip.seats <= 0 ? "Cupos agotados" : "Confirmar solicitud de asiento"}
    </button>
  `;
}

function requestSeat(id) {
  const trip = trips.find((t) => t.id === id);
  if (!trip || trip.seats <= 0) return;

  trip.seats -= 1;
  bookings.unshift({
    route: `${trip.origin} → ${trip.destination}`,
    time: trip.time,
    pickup: trip.pickup,
    contribution: trip.contribution,
    status: "Confirmado"
  });

  saveBookings();
  lastStatusMessage = `Asiento confirmado con ${trip.driver} (${trip.time}). Revisa el punto de recojo en Mis viajes.`;
  selectTrip(trip.id);
  renderBookings();
}

function renderBookings() {
  if (bookings.length === 0) {
    bookingsListEl.innerHTML = `<p class="detail-empty">Aún no has solicitado ningún asiento.</p>`;
    return;
  }

  bookingsListEl.innerHTML = bookings
    .map(
      (b) => `
      <div class="booking-item">
        <span class="status-pill">${b.status}</span>
        <div style="font-weight: 700; font-size: 0.92rem;">${b.route}</div>
        <div style="font-size: 0.82rem; color: var(--muted);">Hora: ${b.time} · Aporte: ${b.contribution}</div>
        <div style="font-size: 0.82rem; color: var(--muted);">Punto de recojo: ${b.pickup}</div>
      </div>
    `
    )
    .join("");
}

searchFormEl.addEventListener("submit", (e) => {
  e.preventDefault();
  lastStatusMessage = "";
  renderTrips(getFilteredTrips());
});

function focusSection(sectionId, btnEl) {
  document.querySelectorAll(".mobile-nav button").forEach((b) => b.classList.remove("active"));
  if (btnEl) btnEl.classList.add("active");
  const target = document.getElementById(sectionId);
  if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
}

function showProfileInfo(btnEl) {
  document.querySelectorAll(".mobile-nav button").forEach((b) => b.classList.remove("active"));
  if (btnEl) btnEl.classList.add("active");
  lastStatusMessage = "Perfil verificado: Camila Paredes · Cuenta activa en EcoRuta Lima.";
  selectTrip(selectedTripId);
  focusSection("detalle", null);
}

renderTrips(trips);
selectTrip(selectedTripId);
renderBookings();
