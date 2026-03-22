const axios = require('axios');
const { db } = require('../config_db');

/**
 * Service to poll external disaster APIs and sync to Firestore.
 * This powers the real-time global alert feed.
 */
const startDisasterWatcher = () => {
  console.log("🛰️ Disaster Watcher Service initiated...");

  // Poll USGS Earthquake Feed every 5 minutes
  setInterval(async () => {
    try {
      const response = await axios.get('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_hour.geojson');
      const earthquakes = response.data.features;

      earthquakes.forEach(async (quake) => {
        const { mag, place, time } = quake.properties;
        const [longitude, latitude] = quake.geometry.coordinates;

        // Filter: Significant events (Magnitude > 4.0)
        if (mag > 4.0) {
          const alertId = `quake_${time}`;
          
          // Sync to Firestore 'global_alerts' collection
          await db.collection('global_alerts').doc(alertId).set({
            type: 'Earthquake',
            title: `Seismic Alert: Mag ${mag}`,
            location: place,
            coordinates: { latitude, longitude },
            severity: mag > 6 ? 'CRITICAL' : 'HIGH',
            timestamp: new Date(time).toISOString(),
            source: 'USGS Real-time Feed'
          }, { merge: true });
        }
      });
    } catch (error) {
      console.error("Watcher Error (USGS):", error.message);
    }
  }, 300000); // 300,000ms = 5 minutes
};

module.exports = { startDisasterWatcher };