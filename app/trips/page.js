'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { collection, getDocs, deleteDoc, doc, orderBy, query } from 'firebase/firestore';
import { db } from '@/services/firebase';
import styles from './trips.module.css';

export default function MyTripsPage() {
  const router = useRouter();
  const { user, loading, loginWithGoogle } = useAuth();
  const [trips, setTrips] = useState([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      setFetching(false);
      return;
    }

    const fetchTrips = async () => {
      try {
        const tripsRef = collection(db, 'users', user.uid, 'trips');
        const q = query(tripsRef, orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        const tripsData = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));
        setTrips(tripsData);
      } catch (err) {
        console.error('Error fetching trips:', err);
        // Fallback: fetch without orderBy if index is missing
        try {
          const tripsRef = collection(db, 'users', user.uid, 'trips');
          const snapshot = await getDocs(tripsRef);
          const tripsData = snapshot.docs.map((d) => ({
            id: d.id,
            ...d.data(),
          }));
          setTrips(tripsData);
        } catch (e2) {
          console.error('Fallback fetch failed:', e2);
        }
      } finally {
        setFetching(false);
      }
    };

    fetchTrips();
  }, [user, loading]);

  const loadTrip = (trip) => {
    sessionStorage.setItem('omnitrip_itinerary', JSON.stringify(trip.itinerary));
    sessionStorage.setItem('omnitrip_prompt', trip.prompt || '');
    router.push('/plan');
  };

  const deleteTrip = async (tripId, e) => {
    e.stopPropagation();
    if (!confirm('Delete this trip?')) return;
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'trips', tripId));
      setTrips((prev) => prev.filter((t) => t.id !== tripId));
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp?.seconds) return 'Unknown date';
    return new Date(timestamp.seconds * 1000).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading || fetching) {
    return (
      <div className={styles.loading}>
        <div className="spinner spinner-lg" />
        <p>Loading your trips...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className={styles.empty}>
        <div className={styles.empty_icon}>🔒</div>
        <h2>Sign in to view your trips</h2>
        <p>Your saved trips are linked to your Google account.</p>
        <button onClick={loginWithGoogle} className="btn btn-primary">
          Sign In with Google
        </button>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>My Trips</h1>
        <p className={styles.subtitle}>{trips.length} saved trip{trips.length !== 1 ? 's' : ''}</p>
      </div>

      {trips.length === 0 ? (
        <div className={styles.empty}>
          <div className={styles.empty_icon}>✈️</div>
          <h2>No saved trips yet</h2>
          <p>Generate a trip and click "Save Trip" to see it here.</p>
          <button onClick={() => router.push('/')} className="btn btn-primary">
            Plan a New Trip
          </button>
        </div>
      ) : (
        <div className={styles.grid}>
          {trips.map((trip) => (
            <div key={trip.id} className={styles.card} onClick={() => loadTrip(trip)} role="button" tabIndex={0}>
              <div className={styles.card_header}>
                <h3 className={styles.card_title}>{trip.itinerary?.tripTitle || 'Untitled Trip'}</h3>
                <button onClick={(e) => deleteTrip(trip.id, e)} className={styles.delete_btn} aria-label="Delete trip">
                  🗑️
                </button>
              </div>
              <p className={styles.card_dest}>📍 {trip.itinerary?.destination || 'Unknown'}</p>
              <div className={styles.card_meta}>
                <span className="badge badge-blue">📅 {trip.itinerary?.totalDays || '?'} Days</span>
                <span className="badge badge-green">💰 ${trip.itinerary?.estimatedTotalCost || '?'}</span>
              </div>
              {trip.prompt && (
                <p className={styles.card_prompt}>"{trip.prompt.slice(0, 80)}{trip.prompt.length > 80 ? '…' : ''}"</p>
              )}
              <p className={styles.card_date}>{formatDate(trip.createdAt)}</p>
            </div>
          ))}
        </div>
      )}

      <div className={styles.actions}>
        <button onClick={() => router.push('/')} className="btn btn-primary">
          ✨ Plan New Trip
        </button>
      </div>
    </div>
  );
}
