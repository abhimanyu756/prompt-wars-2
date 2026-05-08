'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './MapDashboard.module.css';

const CATEGORY_COLORS = {
  food: '#f59e0b',
  culture: '#8b5cf6',
  nature: '#22c55e',
  shopping: '#ec4899',
  transport: '#64748b',
  accommodation: '#06b6d4',
  entertainment: '#f97316',
  default: '#3b82f6',
};

// Singleton: load Google Maps script + libraries only once
let initPromise = null;

function loadGoogleMaps(apiKey) {
  if (initPromise) return initPromise;

  initPromise = (async () => {
    // Inject the script if not already present
    if (!window.google?.maps) {
      await new Promise((resolve, reject) => {
        const existing = document.querySelector('script[src*="maps.googleapis.com"]');
        if (existing) {
          if (window.google?.maps) { resolve(); return; }
          existing.addEventListener('load', resolve);
          existing.addEventListener('error', reject);
          return;
        }
        const script = document.createElement('script');
        script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&v=weekly`;
        script.async = true;
        script.defer = true;
        script.onload = resolve;
        script.onerror = (e) => { initPromise = null; reject(e); };
        document.head.appendChild(script);
      });
    }

    // Import required libraries
    const { Map } = await google.maps.importLibrary('maps');
    const { AdvancedMarkerElement } = await google.maps.importLibrary('marker');
    return { Map, AdvancedMarkerElement };
  })();

  return initPromise;
}

export default function MapDashboard({ itinerary, activeDay, selectedActivity }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);
  const [mapsLoaded, setMapsLoaded] = useState(false);
  const [mapError, setMapError] = useState(false);
  const [streetViewVisible, setStreetViewVisible] = useState(false);
  const [streetViewActivity, setStreetViewActivity] = useState(null);
  const streetViewRef = useRef(null);
  const libsRef = useRef(null);

  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!apiKey || !mapRef.current || mapInstanceRef.current) return;

    loadGoogleMaps(apiKey)
      .then(({ Map, AdvancedMarkerElement }) => {
        libsRef.current = { Map, AdvancedMarkerElement };
        const map = new Map(mapRef.current, {
          center: { lat: 20, lng: 0 },
          zoom: 2,
          mapId: 'DEMO_MAP_ID',
          disableDefaultUI: false,
          zoomControl: true,
          mapTypeControl: false,
          streetViewControl: true,
          fullscreenControl: true,
          gestureHandling: 'greedy',
        });
        mapInstanceRef.current = map;
        setMapsLoaded(true);
        console.log('Google Maps initialized successfully');
      })
      .catch((err) => {
        console.error('Failed to load Google Maps:', err);
        setMapError(true);
      });
  }, []);

  useEffect(() => {
    if (!mapsLoaded || !mapInstanceRef.current || !itinerary?.days?.[activeDay]) return;

    const map = mapInstanceRef.current;
    const { AdvancedMarkerElement } = libsRef.current || {};

    markersRef.current.forEach((m) => {
      try { m.map = null; } catch { /* ignore */ }
    });
    markersRef.current = [];

    const activities = itinerary.days[activeDay].activities;
    if (!activities || !activities.length) return;

    const bounds = new google.maps.LatLngBounds();

    activities.forEach((activity, index) => {
      if (!activity.lat || !activity.lng) return;

      const position = { lat: activity.lat, lng: activity.lng };
      bounds.extend(position);

      const markerEl = document.createElement('div');
      const color = CATEGORY_COLORS[activity.category] || CATEGORY_COLORS.default;
      markerEl.innerHTML = `
        <div style="display:flex;align-items:center;gap:4px;background:${color};color:white;padding:6px 10px;border-radius:20px;font-size:12px;font-weight:600;font-family:Inter,sans-serif;box-shadow:0 4px 12px rgba(0,0,0,0.15);cursor:pointer;white-space:nowrap;">
          <span style="width:20px;height:20px;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,0.3);border-radius:50%;">${index + 1}</span>
          ${activity.name.length > 18 ? activity.name.slice(0, 18) + '…' : activity.name}
        </div>`;

      if (AdvancedMarkerElement) {
        const marker = new AdvancedMarkerElement({
          map,
          position,
          content: markerEl,
          title: activity.name,
        });

        marker.addEventListener('gmp-click', () => {
          setStreetViewActivity(activity);
          setStreetViewVisible(true);
        });

        markersRef.current.push(marker);
      } else {
        const marker = new google.maps.Marker({ map, position, title: activity.name, label: `${index + 1}` });
        marker.addListener('click', () => {
          setStreetViewActivity(activity);
          setStreetViewVisible(true);
        });
        markersRef.current.push(marker);
      }
    });

    map.fitBounds(bounds, { padding: 60 });
  }, [itinerary, activeDay, mapsLoaded]);

  useEffect(() => {
    if (!mapInstanceRef.current || !selectedActivity?.lat) return;
    mapInstanceRef.current.panTo({ lat: selectedActivity.lat, lng: selectedActivity.lng });
    mapInstanceRef.current.setZoom(16);
    setStreetViewActivity(selectedActivity);
    setStreetViewVisible(true);
  }, [selectedActivity]);

  useEffect(() => {
    if (!streetViewVisible || !streetViewActivity || !streetViewRef.current || !mapsLoaded) return;
    new google.maps.StreetViewPanorama(streetViewRef.current, {
      position: { lat: streetViewActivity.lat, lng: streetViewActivity.lng },
      pov: { heading: 165, pitch: 0 },
      zoom: 1,
    });
  }, [streetViewVisible, streetViewActivity, mapsLoaded]);

  return (
    <div className={styles.map_container}>
      {mapError && (
        <div style={{ padding: '20px', textAlign: 'center', color: '#ef4444', fontSize: '14px' }}>
          ⚠️ Map failed to load. Check that billing is enabled on your GCP project.
        </div>
      )}
      <div ref={mapRef} className={styles.map} id="omnitrip-map" aria-label="Trip itinerary map" />

      {streetViewVisible && streetViewActivity && (
        <div className={styles.streetview_panel}>
          <div className={styles.streetview_header}>
            <h4>{streetViewActivity.name}</h4>
            <button onClick={() => setStreetViewVisible(false)} className={styles.close_btn} aria-label="Close Street View">✕</button>
          </div>
          <div ref={streetViewRef} className={styles.streetview} />
        </div>
      )}
    </div>
  );
}
