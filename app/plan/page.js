'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/services/firebase';
import ItineraryTimeline from '@/components/ItineraryTimeline';
import MapDashboard from '@/components/MapDashboard';
import DetourModal from '@/components/DetourModal';
import CalendarSync from '@/components/CalendarSync';
import styles from './plan.module.css';

export default function PlanPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [itinerary, setItinerary] = useState(null);
  const [activeDay, setActiveDay] = useState(0);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [detourOpen, setDetourOpen] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem('omnitrip_itinerary');
    if (stored) {
      try {
        setItinerary(JSON.parse(stored));
      } catch {
        router.push('/');
      }
    } else {
      router.push('/');
    }
  }, [router]);

  // Save trip to Firestore
  const saveTrip = async () => {
    if (!user || !itinerary) return;
    try {
      const tripRef = doc(db, 'users', user.uid, 'trips', `trip_${Date.now()}`);
      await setDoc(tripRef, {
        itinerary,
        prompt: sessionStorage.getItem('omnitrip_prompt') || '',
        createdAt: serverTimestamp(),
        userId: user.uid,
      });
      setSaved(true);
    } catch (err) {
      console.error('Save error:', err);
      alert(`Failed to save trip: ${err.message}. (Check Firebase Firestore security rules)`);
    }
  };

  const handleItineraryUpdate = (newItinerary) => {
    setItinerary(newItinerary);
    sessionStorage.setItem('omnitrip_itinerary', JSON.stringify(newItinerary));
  };

  if (!itinerary) {
    return (
      <div className={styles.loading}>
        <div className="spinner spinner-lg" />
        <p>Loading your trip...</p>
      </div>
    );
  }

  return (
    <div className={styles.plan_page}>
      {/* Top Action Bar */}
      <div className={styles.action_bar}>
        <div className={styles.action_left}>
          <button onClick={() => router.push('/')} className="btn btn-ghost btn-sm">
            ← New Trip
          </button>
          <h2 className={styles.plan_title}>{itinerary.tripTitle}</h2>
          <button
            onClick={async () => {
              try {
                const res = await fetch(`/api/youtube?destination=${encodeURIComponent(itinerary.destination)}`);
                const data = await res.json();
                if (data.videoId) {
                  window.open(`https://www.youtube.com/watch?v=${data.videoId}`, '_blank');
                } else {
                  alert('Make sure YouTube Data API v3 is enabled in Google Cloud Console!');
                }
              } catch (e) {
                alert('Failed to fetch vlog.');
              }
            }}
            className="btn btn-ghost btn-sm"
            aria-label="Watch a travel vlog for this destination on YouTube"
          >
            📺 Watch Vlog
          </button>
        </div>
        <div className={styles.action_right}>
          <button onClick={() => setDetourOpen(true)} className="btn btn-secondary btn-sm" id="detour-btn">
            🔄 Detour
          </button>
          <button onClick={saveTrip} className="btn btn-ghost btn-sm" disabled={saved || !user} id="save-trip-btn">
            {saved ? '✅ Saved' : '💾 Save Trip'}
          </button>
          <CalendarSync itinerary={itinerary} />
        </div>
      </div>

      {/* Main Content: Sidebar + Map */}
      <div className={styles.content}>
        <aside className={styles.sidebar} aria-label="Itinerary timeline">
          <ItineraryTimeline
            itinerary={itinerary}
            activeDay={activeDay}
            setActiveDay={setActiveDay}
            onActivityClick={setSelectedActivity}
          />
        </aside>
        <section className={styles.map_area} aria-label="Trip map view">
          <MapDashboard
            itinerary={itinerary}
            activeDay={activeDay}
            selectedActivity={selectedActivity}
          />
        </section>
      </div>

      {/* Detour Modal */}
      <DetourModal
        isOpen={detourOpen}
        onClose={() => setDetourOpen(false)}
        itinerary={itinerary}
        activeDay={activeDay}
        onItineraryUpdate={handleItineraryUpdate}
      />
    </div>
  );
}
