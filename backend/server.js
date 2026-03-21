const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

let ambulanceLocation = { lat: 12.9716, lng: 77.5946 };

let signals = [
  { id: 1, lat: 12.972, lng: 77.595, status: "RED" },
  { id: 2, lat: 12.973, lng: 77.596, status: "RED" }
];

function getDistance(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) *
    Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) ** 2;

  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getTraffic() {
  const hour = new Date().getHours();
  if (hour >= 8 && hour <= 11) return "HIGH";
  if (hour >= 17 && hour <= 20) return "HIGH";
  return "LOW";
}

function updateSignals() {
  let closest = null;
  let minDistance = Infinity;

  signals.forEach(signal => {
    const dist = getDistance(
      ambulanceLocation.lat,
      ambulanceLocation.lng,
      signal.lat,
      signal.lng
    );

    if (dist < minDistance) {
      minDistance = dist;
      closest = signal;
    }
  });

  signals.forEach(signal => {
    if (closest && signal.id === closest.id && minDistance < 200) {
      signal.status = "GREEN";
    } else {
      signal.status = "RED";
    }
  });
}

app.get("/status", (req, res) => {
  updateSignals();

  res.json({
    ambulance: ambulanceLocation,
    traffic: getTraffic(),
    eta: Math.floor(Math.random() * 10) + 5 + " mins",
    signals: signals.map(s => ({
      id: s.id,
      status: s.status
    }))
  });
});

app.post("/update-location", (req, res) => {
  const { lat, lng } = req.body;

  if (typeof lat !== "number" || typeof lng !== "number") {
    return res.status(400).json({ error: "Invalid location data" });
  }

  ambulanceLocation = { lat, lng };
  console.log("Updated location:", ambulanceLocation);

  res.json({ message: "Location updated" });
});

app.get("/location", (req, res) => {
  res.json(ambulanceLocation);
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// staged changes - thse can be committed 
// changes - these need to be staged before committing