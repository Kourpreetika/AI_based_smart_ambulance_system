let map;
let ambulance;

let signals = [
  { lat: 12.972, lng: 77.595, status: "RED" },
  { lat: 12.973, lng: 77.596, status: "RED" }
];

// 🚀 INIT MAP
function initMap() {
  const start = { lat: 12.9716, lng: 77.5946 };

  map = new google.maps.Map(document.getElementById("map"), {
    zoom: 13,
    center: start,
    
  });

  ambulance = new google.maps.Marker({
    position: start,
    map: map,
    icon: "https://maps.google.com/mapfiles/kml/shapes/hospitals.png"
  });

  // 🚦 Signals
  signals.forEach(signal => {
    const marker = new google.maps.Marker({
      position: { lat: signal.lat, lng: signal.lng },
      map: map,
      icon: "http://maps.google.com/mapfiles/ms/icons/red-dot.png"
    });

    signal.marker = marker;
  });

  // 🛣️ Route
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

  // 🔁 Real-time updates
  setInterval(getLocationFromBackend, 2000);
  setInterval(getDashboardData, 2000); // ✅ Dashboard updates
}


// 🌐 GET LOCATION FROM BACKEND
function getLocationFromBackend() {
  fetch("http://localhost:5000/location")
    .then(res => res.json())
    .then(data => {
      ambulance.setPosition(data);
      map.panTo(data);

      console.log("Traffic:", getTraffic());

      updateSignals();
    })
    .catch(err => console.error("Location error:", err));
}


// 📊 DASHBOARD DATA
function getDashboardData() {
  fetch("http://localhost:5000/status")
    .then(res => res.json())
    .then(data => {

      document.getElementById("ambulanceData").innerText =
        `Ambulance: (${data.ambulance.lat.toFixed(4)}, ${data.ambulance.lng.toFixed(4)})`;

      document.getElementById("trafficData").innerText =
        `Traffic: ${data.traffic}`;

      document.getElementById("etaData").innerText =
        `ETA: ${data.eta}`;

      const list = document.getElementById("signalList");
      list.innerHTML = "";

      data.signals.forEach(signal => {
        const li = document.createElement("li");

        // 🔥 Color indication
        li.innerText = `Signal ${signal.id}: ${signal.status}`;
        li.style.color = signal.status === "GREEN" ? "green" : "red";

        list.appendChild(li);
      });
    })
    .catch(err => console.error("Dashboard error:", err));
}


// 📏 HAVERSINE DISTANCE
function getDistance(lat1, lng1, lat2, lng2) {
  const R = 6371;

  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) *
    Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) ** 2;

  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}


// 🚦 UPDATE SIGNALS
function updateSignals() {
  const ambPos = ambulance.getPosition();

  let closestSignal = null;
  let minDistance = Infinity;

  signals.forEach(signal => {
    const distance = getDistance(
      ambPos.lat(),
      ambPos.lng(),
      signal.lat,
      signal.lng
    );

    if (distance < minDistance) {
      minDistance = distance;
      closestSignal = signal;
    }
  });

  signals.forEach(signal => {
    if (signal === closestSignal && minDistance < 0.2) {
      signal.marker.setIcon("http://maps.google.com/mapfiles/ms/icons/green-dot.png");
      signal.status = "GREEN";
    } else {
      signal.marker.setIcon("http://maps.google.com/mapfiles/ms/icons/red-dot.png");
      signal.status = "RED";
    }
  });
}


// 🚦 SIMPLE TRAFFIC AI
function getTraffic() {
  const hour = new Date().getHours();

  if (hour >= 8 && hour <= 11) return "HIGH";
  if (hour >= 17 && hour <= 20) return "HIGH";

  return "LOW";
}


// 🚀 START
window.onload = initMap;