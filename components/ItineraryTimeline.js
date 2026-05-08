'use client';

import { useState, useRef } from 'react';
import styles from './ItineraryTimeline.module.css';

const CATEGORY_ICONS = {
  food: '🍽️',
  culture: '🏛️',
  nature: '🌿',
  shopping: '🛍️',
  transport: '🚌',
  accommodation: '🏨',
  entertainment: '🎭',
  default: '📍',
};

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

export default function ItineraryTimeline({ itinerary, activeDay, setActiveDay, onActivityClick, onTranslate }) {
  const [translatingId, setTranslatingId] = useState(null);
  const [translations, setTranslations] = useState({});

  const [playingId, setPlayingId] = useState(null);
  const audioRef = useRef(null);

  // Detect user's preferred language from browser
  const getUserLanguage = () => {
    const lang = navigator.language || navigator.userLanguage || 'hi';
    return lang.split('-')[0]; // 'en-US' → 'en', 'hi-IN' → 'hi'
  };

  const handleTranslate = async (activity) => {
    if (translations[activity.id]) return;
    setTranslatingId(activity.id);
    try {
      const userLang = getUserLanguage();
      const textToTranslate = `${activity.name}. ${activity.description}. ${activity.tips || ''}`;
      
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: textToTranslate,
          targetLanguage: userLang, // Translate to user's language
        }),
      });
      const data = await res.json();
      setTranslations((prev) => ({
        ...prev,
        [activity.id]: data.translatedText,
      }));
    } catch (err) {
      console.error('Translation error:', err);
    } finally {
      setTranslatingId(null);
    }
  };

  const handleSpeak = async (activity) => {
    if (playingId === activity.id) {
      // If currently playing this activity, stop it
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      setPlayingId(null);
      return;
    }

    setPlayingId(activity.id);
    try {
      // Use translated text if available, otherwise original
      const textToSpeak = translations[activity.id] || `${activity.name}. ${activity.description}`;
      const langCode = translations[activity.id] ? getUserLanguage() : 'en';

      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: textToSpeak,
          languageCode: langCode,
        }),
      });

      if (!res.ok) throw new Error('Failed to fetch audio');

      const data = await res.json();
      if (data.audioContent) {
        const audioSrc = `data:audio/mp3;base64,${data.audioContent}`;
        if (audioRef.current) {
          audioRef.current.pause();
        }
        audioRef.current = new Audio(audioSrc);
        audioRef.current.play();
        audioRef.current.onended = () => setPlayingId(null);
      }
    } catch (err) {
      console.error('TTS error:', err);
      setPlayingId(null);
    }
  };

  const currentDay = itinerary.days[activeDay];

  return (
    <div className={styles.timeline}>
      {/* Trip Summary Header */}
      <div className={styles.header}>
        <h2 className={styles.trip_title}>{itinerary.tripTitle}</h2>
        <p className={styles.trip_summary}>{itinerary.summary}</p>
        <div className={styles.trip_meta}>
          <span className="badge badge-blue">📍 {itinerary.destination}</span>
          <span className="badge badge-green">💰 ~${itinerary.estimatedTotalCost}</span>
          <span className="badge badge-amber">📅 {itinerary.totalDays} Days</span>
        </div>
      </div>

      {/* Day Tabs */}
      <div className={styles.day_tabs} role="tablist" aria-label="Trip days">
        {itinerary.days.map((day, i) => (
          <button
            key={i}
            role="tab"
            aria-selected={activeDay === i}
            className={`${styles.day_tab} ${activeDay === i ? styles.day_tab_active : ''}`}
            onClick={() => setActiveDay(i)}
          >
            <span className={styles.day_number}>Day {day.dayNumber}</span>
            <span className={styles.day_theme}>{day.theme}</span>
          </button>
        ))}
      </div>

      {/* Activities List */}
      <div className={styles.activities} role="tabpanel">
        {currentDay?.activities?.map((activity, i) => (
          <div
            key={activity.id || i}
            className={styles.activity_card}
            onClick={() => onActivityClick?.(activity)}
            role="button"
            tabIndex={0}
            aria-label={`${activity.name} at ${activity.startTime}`}
            onKeyDown={(e) => e.key === 'Enter' && onActivityClick?.(activity)}
          >
            <div className={styles.time_marker}>
              <span className={styles.time}>{activity.startTime}</span>
              <div
                className={styles.dot}
                style={{ backgroundColor: CATEGORY_COLORS[activity.category] || CATEGORY_COLORS.default }}
              />
              {i < currentDay.activities.length - 1 && <div className={styles.line} />}
            </div>

            <div className={styles.activity_content}>
              <div className={styles.activity_header}>
                <span className={styles.category_icon}>
                  {CATEGORY_ICONS[activity.category] || CATEGORY_ICONS.default}
                </span>
                <h4 className={styles.activity_name}>{activity.name}</h4>
              </div>
              <p className={styles.activity_desc}>{activity.description}</p>

              {translations[activity.id] && (
                <p className={styles.translation}>
                  <span className={styles.translate_badge}>🌐 Translated</span>
                  {translations[activity.id]}
                </p>
              )}

              <div className={styles.activity_meta}>
                <span>⏱ {activity.estimatedDuration} min</span>
                <span>💵 ${activity.estimatedCost}</span>
                {activity.accessibilityNotes && (
                  <span className={styles.accessibility}>♿ {activity.accessibilityNotes}</span>
                )}
              </div>

              {activity.tips && (
                <p className={styles.tips}>💡 {activity.tips}</p>
              )}

              <div className={styles.activity_actions}>
                <button
                  className={styles.action_btn}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleTranslate(activity);
                  }}
                  disabled={translatingId === activity.id || translations[activity.id]}
                  aria-label={`Translate details for ${activity.name}`}
                >
                  {translatingId === activity.id ? (
                    <span className="spinner" style={{ width: 14, height: 14 }} />
                  ) : translations[activity.id] ? (
                    '✓ Translated'
                  ) : (
                    '🌐 Translate'
                  )}
                </button>
                <button
                  className={styles.action_btn}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSpeak(activity);
                  }}
                  aria-label={playingId === activity.id ? "Stop reading" : "Listen to description"}
                >
                  {playingId === activity.id ? '⏹️ Stop' : '🔊 Listen'}
                </button>
                <button
                  className={styles.action_btn}
                  onClick={(e) => {
                    e.stopPropagation();
                    onActivityClick?.(activity);
                  }}
                  aria-label={`View ${activity.name} on Street View`}
                >
                  🗺️ Street View
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
