'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import styles from './TripForm.module.css';

const SAMPLE_PROMPTS = [
  "3-day romantic trip to Paris with a $2000 budget, we love art and walking",
  "5-day family adventure in Tokyo, kid-friendly, wheelchair accessible, budget $4000",
  "Weekend foodie tour of Bangkok, street food focus, under $800",
  "7-day nature retreat in New Zealand, hiking and photography, moderate budget",
];

export default function TripForm() {
  const { user, loginWithGoogle } = useAuth();
  const router = useRouter();
  const [prompt, setPrompt] = useState('');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be under 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result.split(',')[1];
      setImage({ base64, mimeType: file.type });
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImage(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!prompt.trim()) {
      setError('Please describe your dream trip!');
      return;
    }

    if (prompt.length > 600) {
      setError('Prompt is too long. Please keep it under 600 characters to save AI tokens.');
      return;
    }

    if (!user) {
      try {
        await loginWithGoogle();
      } catch {
        setError('Please sign in to generate trips');
        return;
      }
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/generate-trip', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt.trim(),
          imageBase64: image?.base64,
          mimeType: image?.mimeType,
        }),
      });

      if (!res.ok) {
        let errorMsg = 'Failed to generate trip';
        try {
          const errorData = await res.json();
          errorMsg = errorData.error || errorMsg;
        } catch (e) {
          // ignore JSON parse error
        }
        throw new Error(errorMsg);
      }

      const data = await res.json();

      // Store itinerary in sessionStorage for the planner page
      sessionStorage.setItem('omnitrip_itinerary', JSON.stringify(data.itinerary));
      sessionStorage.setItem('omnitrip_prompt', prompt);

      router.push('/plan');
    } catch (err) {
      console.error('Trip generation error:', err);
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const useSamplePrompt = (sample) => {
    setPrompt(sample);
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form} id="trip-form">
      <div className={styles.input_group}>
        <label htmlFor="trip-prompt" className={styles.label}>
          Describe your dream trip
        </label>
        <textarea
          id="trip-prompt"
          className={`input textarea ${styles.textarea}`}
          placeholder="e.g., I want a 5-day trip to Japan focused on temples, ramen, and cherry blossoms. Budget around $3000. I need wheelchair-accessible locations..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={4}
          aria-describedby="prompt-help"
        />
        <p id="prompt-help" className={styles.help_text}>
          Include destination, duration, budget, interests, and any accessibility needs.
        </p>
      </div>

      {/* Image Upload */}
      <div className={styles.upload_section}>
        <label className={styles.upload_label}>
          <span className={styles.upload_icon}>🖼️</span>
          Upload Inspiration Image
          <span className={styles.upload_subtitle}>(optional — let AI match the vibe)</span>
        </label>
        <div className={styles.upload_area}>
          {imagePreview ? (
            <div className={styles.preview_container}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imagePreview} alt="Inspiration preview" className={styles.preview_img} />
              <button
                type="button"
                onClick={removeImage}
                className={styles.remove_btn}
                aria-label="Remove uploaded image"
              >
                ✕
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={styles.dropzone}
              aria-label="Click to upload an inspiration image"
            >
              <span className={styles.dropzone_icon}>📷</span>
              <span>Click to upload</span>
              <span className={styles.dropzone_hint}>JPG, PNG under 5MB</span>
            </button>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImageUpload}
            className="sr-only"
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Sample Prompts */}
      <div className={styles.samples}>
        <p className={styles.samples_label}>Try a sample:</p>
        <div className={styles.sample_chips}>
          {SAMPLE_PROMPTS.map((sample, i) => (
            <button
              key={i}
              type="button"
              onClick={() => useSamplePrompt(sample)}
              className={styles.chip}
            >
              {sample.length > 50 ? sample.slice(0, 50) + '…' : sample}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className={styles.error} role="alert">
          <span>⚠️</span> {error}
        </div>
      )}

      <button
        type="submit"
        className={`btn btn-primary btn-lg ${styles.submit_btn}`}
        disabled={loading}
        id="generate-trip-btn"
      >
        {loading ? (
          <>
            <span className="spinner" aria-hidden="true"></span>
            Generating your trip...
          </>
        ) : (
          <>
            <span aria-hidden="true">✨</span>
            Generate My Trip
          </>
        )}
      </button>
    </form>
  );
}
