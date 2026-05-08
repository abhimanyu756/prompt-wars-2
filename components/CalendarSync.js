'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import styles from './CalendarSync.module.css';

export default function CalendarSync({ itinerary }) {
  const { accessToken, user, loginWithGoogle, logout } = useAuth();
  const [syncing, setSyncing] = useState(false);
  const [synced, setSynced] = useState(false);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState('');

  const syncToCalendar = async () => {
    let token = accessToken;

    // If not logged in, trigger login first
    if (!token || !user) {
      try {
        await loginWithGoogle();
        return; // Will re-render with new token, user clicks again
      } catch {
        setError('Please sign in to sync to Google Calendar');
        return;
      }
    }

    setSyncing(true);
    setError('');
    setProgress('Starting sync...');

    try {
      let successCount = 0;
      let totalEvents = 0;
      
      for (const day of itinerary.days) {
        totalEvents += day.activities.length;
      }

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

          const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(event),
          });

          if (res.status === 403 || res.status === 401) {
            // Token expired or missing scope — re-authenticate
            const errData = await res.json().catch(() => ({}));
            console.error('Calendar API error:', res.status, errData);
            
            // Sign out and ask user to sign in again
            await logout();
            setError('Calendar access denied. Please sign out and sign in again to grant calendar permissions.');
            setSyncing(false);
            setProgress('');
            return;
          }

          if (!res.ok) {
            console.error('Calendar event failed:', res.status, await res.text());
          } else {
            successCount++;
          }

          setProgress(`Syncing ${successCount}/${totalEvents} events...`);
        }
      }

      if (successCount > 0) {
        setSynced(true);
        setProgress(`✅ ${successCount} events synced!`);
      } else {
        setError('No events were synced. Try signing out and back in.');
      }
    } catch (err) {
      console.error('Calendar sync error:', err);
      setError('Failed to sync. Try signing out and back in.');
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
      {progress && !error && <p className={styles.progress}>{progress}</p>}
      {error && (
        <div className={styles.error}>
          <p>{error}</p>
          <button onClick={async () => { await logout(); setError('Now click "Sync to Google Calendar" to sign in again.'); }} className={styles.reauth_btn}>
            🔄 Sign Out & Re-authenticate
          </button>
        </div>
      )}
    </div>
  );
}
