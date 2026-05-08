'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import styles from './CalendarSync.module.css';

export default function CalendarSync({ itinerary }) {
  const { accessToken, user, loginWithGoogle } = useAuth();
  const [syncing, setSyncing] = useState(false);
  const [synced, setSynced] = useState(false);
  const [error, setError] = useState('');

  const syncToCalendar = async () => {
    let token = accessToken;

    if (!token || !user) {
      try {
        await loginWithGoogle();
        return; // Will re-render with new token
      } catch {
        setError('Please sign in to sync to Google Calendar');
        return;
      }
    }

    setSyncing(true);
    setError('');

    try {
      for (const day of itinerary.days) {
        for (const activity of day.activities) {
          const startDate = new Date();
          startDate.setDate(startDate.getDate() + day.dayNumber - 1);
          const [hours, minutes] = (activity.startTime || '09:00').split(':').map(Number);
          startDate.setHours(hours, minutes, 0, 0);

          const endDate = new Date(startDate);
          endDate.setMinutes(endDate.getMinutes() + (activity.estimatedDuration || 60));

          const event = {
            summary: `${activity.name} — OmniTrip`,
            description: `${activity.description}\n\n💡 Tips: ${activity.tips || 'N/A'}\n♿ Accessibility: ${activity.accessibilityNotes || 'N/A'}\n💵 Est. Cost: $${activity.estimatedCost}`,
            start: { dateTime: startDate.toISOString(), timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone },
            end: { dateTime: endDate.toISOString(), timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone },
            location: activity.lat && activity.lng ? `${activity.lat}, ${activity.lng}` : undefined,
          };

          await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(event),
          });
        }
      }
      setSynced(true);
    } catch (err) {
      console.error('Calendar sync error:', err);
      setError('Failed to sync. Your session may have expired — try signing in again.');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className={styles.container}>
      <button
        onClick={syncToCalendar}
        className={`btn ${synced ? 'btn-secondary' : 'btn-primary'} ${styles.sync_btn}`}
        disabled={syncing || synced || !itinerary}
        aria-label="Sync trip to Google Calendar"
        id="sync-calendar-btn"
      >
        {syncing ? (
          <><span className="spinner" aria-hidden="true" />Syncing...</>
        ) : synced ? (
          <>✅ Synced to Calendar</>
        ) : (
          <>📅 Sync to Google Calendar</>
        )}
      </button>
      {error && <p className={styles.error}>{error}</p>}
    </div>
  );
}
