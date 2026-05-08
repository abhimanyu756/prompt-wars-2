'use client';

import { useState } from 'react';
import styles from './DetourModal.module.css';

const QUICK_DETOURS = [
  { label: '🌧️ It started raining', prompt: 'It started raining, suggest indoor alternatives for remaining activities' },
  { label: '🍕 I\'m hungry now', prompt: 'I\'m hungry right now, add a highly-rated restaurant stop near my current location' },
  { label: '😴 We\'re tired', prompt: 'We are tired, reduce the remaining activities and add a rest/cafe stop' },
  { label: '☀️ Weather is great', prompt: 'The weather is amazing, replace indoor activities with outdoor ones' },
  { label: '🎉 Want more nightlife', prompt: 'We want nightlife and evening entertainment, adjust the schedule' },
  { label: '👶 Kid needs a break', prompt: 'The kids need a break, add a park or playground stop' },
];

export default function DetourModal({ isOpen, onClose, itinerary, activeDay, onItineraryUpdate }) {
  const [customPrompt, setCustomPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleDetour = async (detourPrompt) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/detour', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentItinerary: itinerary, userMessage: detourPrompt, currentDayIndex: activeDay }),
      });
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      onItineraryUpdate(data.itinerary);
      onClose();
    } catch (err) {
      setError('Failed to adjust itinerary. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.overlay} onClick={onClose} role="dialog" aria-modal="true" aria-label="Adjust your itinerary">
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modal_header}>
          <div>
            <h3 className={styles.modal_title}>🔄 Need a Detour?</h3>
            <p className={styles.modal_subtitle}>Tell us what changed and we'll adapt your itinerary in real-time</p>
          </div>
          <button onClick={onClose} className={styles.close_btn} aria-label="Close detour modal">✕</button>
        </div>
        <div className={styles.modal_body}>
          <div className={styles.quick_section}>
            <p className={styles.section_label}>Quick adjustments</p>
            <div className={styles.quick_grid}>
              {QUICK_DETOURS.map((detour, i) => (
                <button key={i} className={styles.quick_btn} onClick={() => handleDetour(detour.prompt)} disabled={loading}>
                  {detour.label}
                </button>
              ))}
            </div>
          </div>
          <div className={styles.divider}><span>or type your own</span></div>
          <form onSubmit={(e) => { e.preventDefault(); if (customPrompt.trim()) handleDetour(customPrompt.trim()); }} className={styles.custom_form}>
            <input type="text" className="input" placeholder="e.g., We found a cool local market..." value={customPrompt} onChange={(e) => setCustomPrompt(e.target.value)} disabled={loading} aria-label="Custom detour request" />
            <button type="submit" className="btn btn-primary" disabled={loading || !customPrompt.trim()}>
              {loading ? <><span className="spinner" aria-hidden="true" />Adapting...</> : 'Apply'}
            </button>
          </form>
          {error && <div className={styles.error} role="alert">⚠️ {error}</div>}
        </div>
      </div>
    </div>
  );
}
