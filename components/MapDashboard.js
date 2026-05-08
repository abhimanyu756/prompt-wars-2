'use client';

import { useEffect, useRef, useState } from 'react';
import { Loader } from '@googlemaps/js-api-loader';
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

export default function MapDashboard({ itinerary, activeDay, selectedActivity }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);
  const [streetViewVisible, setStreetViewVisible] = useState(false);
  const [streetViewActivity, setStreetViewActivity] = useState(null);
  const streetViewRef = useRef(null);

  // Initialize Google Maps
  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!apiKey || !mapRef.current) return;

    const loader = new Loader({
      apiKey,
      version: 'weekly',
      libraries: ['marker', 'streetView'],
    });

    loader.importLibrary('maps').then(async ({ Map }) => {
      const { AdvancedMarkerElement } = await loader.importLibrary('marker');

      const map = new Map(mapRef.current, {
        center: { lat: 20, lng: 0 },
        zoom: 2,
        mapId: 'omnitrip_map',
        disableDefaultUI: false,
        zoomControl: true,
        mapTypeControl: false,
        streetViewControl: true,
        fullscreenControl: true,
        gestureHandling: 'greedy',
        styles: [
          {
            featureType: 'water',
            elementType: 'geometry',
            stylers: [{ color: '#dbeafe' }],
          },
          {
            featureType: 'landscape',
            elementType: 'geometry',
            stylers: [{ color: '#f1f5f9' }],
          },
        ],
      });

      mapInstanceRef.current = map;
      window._gMapInstance = map;
      window._AdvancedMarkerElement = AdvancedMarkerElement;
    });
  }, []);

  // Update markers when day changes
  useEffect(() => {
    if (!mapInstanceRef.current || !itinerary?.days?.[activeDay]) return;

    const map = mapInstanceRef.current;
    const AdvancedMarkerElement = window._AdvancedMarkerElement;

    // Clear existing markers
    markersRef.current.forEach((m) => (m.map = null));
    markersRef.current = [];

    const activities = itinerary.days[activeDay].activities;
    if (!activities.length) return;

    const bounds = new google.maps.LatLngBounds();

    activities.forEach((activity, index) => {
      if (!activity.lat || !activity.lng) return;

      const position = { lat: activity.lat, lng: activity.lng };
      bounds.extend(position);

      // Create custom marker element
      const markerEl = document.createElement('div');
      markerEl.className = 'omnitrip-marker';
      markerEl.innerHTML = `
        <div style="
          display: flex; align-items: center; gap: 4px;
          background: ${CATEGORY_COLORS[activity.category] || CATEGORY_COLORS.default};
          color: white; padding: 6px 10px; border-radius: 20px;
          font-size: 12px; font-weight: 600; font-family: Inter, sans-serif;
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
          cursor: pointer; white-space: nowrap;
          transform: translateY(0); transition: transform 200ms ease;
        " onmouseover="this.style.transform='translateY(-4px) scale(1.05)'"
          onmouseout="this.style.transform='translateY(0) scale(1)'"
        >
          <span style="font-size: 14px; width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; background: rgba(255,255,255,0.3); border-radius: 50%;">${index + 1}</span>
          ${activity.name.length > 20 ? activity.name.slice(0, 20) + '…' : activity.name}
        </div>
      `;

      if (AdvancedMarkerElement) {
        const marker = new AdvancedMarkerElement({
          map,
          position,
          content: markerEl,
          title: activity.name,
        });

        marker.addListener('click', () => {
          setStreetViewActivity(activity);
          setStreetViewVisible(true);
        });

        markersRef.current.push(marker);
      }
    });

    map.fitBounds(bounds, { padding: 60 });
  }, [itinerary, activeDay]);

  // Pan to selected activity
  useEffect(() => {
    if (!mapInstanceRef.current || !selectedActivity?.lat) return;
    mapInstanceRef.current.panTo({ lat: selectedActivity.lat, lng: selectedActivity.lng });
    mapInstanceRef.current.setZoom(16);
    setStreetViewActivity(selectedActivity);
    setStreetViewVisible(true);
  }, [selectedActivity]);

  // Street View
  useEffect(() => {
    if (!streetViewVisible || !streetViewActivity || !streetViewRef.current) return;

    const panorama = new google.maps.StreetViewPanorama(streetViewRef.current, {
      position: { lat: streetViewActivity.lat, lng: streetViewActivity.lng },
      pov: { heading: 165, pitch: 0 },
      zoom: 1,
      addressControl: false,
      showRoadLabels: false,
    });
  }, [streetViewVisible, streetViewActivity]);

  return (
    <div className={styles.map_container}>
      <div ref={mapRef} className={styles.map} id="omnitrip-map" aria-label="Trip itinerary map" />

      {/* Street View Panel */}
      {streetViewVisible && streetViewActivity && (
        <div className={styles.streetview_panel}>
          <div className={styles.streetview_header}>
            <h4>{streetViewActivity.name}</h4>
            <button
              onClick={() => setStreetViewVisible(false)}
              className={styles.close_btn}
              aria-label="Close Street View"
            >
              ✕
            </button>
          </div>
          <div ref={streetViewRef} className={styles.streetview} />
        </div>
      )}
    </div>
  );
}
