let map;
let ambulance;

// Backend URL
const BASE_URL = "http://localhost:5000";

// 🚀 INIT MAP
function initMap() {
  const start = { lat: 12.9716, lng: 77.5946 };

  map = new google.maps.Map(document.getElementById("map"), {
    zoom: 13,
    center: start,
    
  });

  // 🚑 Ambulance Marker
  ambulance = new google.maps.Marker({
    position: start,
    map: map,
    icon: "https://maps.google.com/mapfiles/kml/shapes/hospitals.png"
  });

  // 🚦 Signal Markers (initial dummy, will update from backend)
  window.signalMarkers = {};

  // 🛣️ Route (static for now)
  const directionsService = new google.maps.DirectionsService();
  const directionsRenderer = new google.maps.DirectionsRenderer();
  directionsRenderer.setMap(map);

  directionsService.route(
    {
      origin: start,
      destination: { lat: 12.9352, lng: 77.6245 },
      travelMode: "DRIVING",
    },
    (result, status) => {
      if (status === "OK") {
        directionsRenderer.setDirections(result);
      }
    }
  );

  // 🔁 Fetch data every 2 sec
  setInterval(getDashboardData, 2000);
}

// 📊 GET EVERYTHING FROM BACKEND (Single Source of Truth)
function getDashboardData() {
  fetch(`${BASE_URL}/status`)
    .then(res => res.json())
    .then(data => {

      if (!data) return;

      // 🚑 Update ambulance position
      const position = {
        lat: data.ambulance.lat,
        lng: data.ambulance.lng
      };

      ambulance.setPosition(position);
      map.panTo(position);

      // 📊 Dashboard UI
      document.getElementById("ambulanceData").innerText =
        `🚑 Ambulance: (${position.lat.toFixed(4)}, ${position.lng.toFixed(4)})`;

      document.getElementById("trafficData").innerText =
        `🚦 Traffic: ${data.traffic}`;

      document.getElementById("etaData").innerText =
        `⏱ ETA: ${data.eta}`;

      // 🚦 Signals UI + Map Markers
      const list = document.getElementById("signalList");
      list.innerHTML = "";

      data.signals.forEach(signal => {
        // 📝 List UI
        const li = document.createElement("li");
        li.innerText = `Signal ${signal.id}: ${signal.status}`;
        li.style.color = signal.status === "GREEN" ? "green" : "red";
        list.appendChild(li);

        // 📍 Marker Handling
        if (!window.signalMarkers[signal.id]) {
          // create marker if not exists
          const marker = new google.maps.Marker({
            position: signal.id === 1
              ? { lat: 12.972, lng: 77.595 }
              : { lat: 12.973, lng: 77.596 },
            map: map,
          });

          window.signalMarkers[signal.id] = marker;
        }

        // 🎨 Update marker color
        const icon = signal.status === "GREEN"
          ? "http://maps.google.com/mapfiles/ms/icons/green-dot.png"
          : "http://maps.google.com/mapfiles/ms/icons/red-dot.png";

        window.signalMarkers[signal.id].setIcon(icon);
      });

    })
    .catch(err => {
      console.error("Error:", err);

      document.getElementById("ambulanceData").innerText =
        "⚠️ Server not responding";
    });
}

// 🚀 START
window.onload = initMap;