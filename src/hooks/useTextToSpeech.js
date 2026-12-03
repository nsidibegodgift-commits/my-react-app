import { useState } from 'react';
import { SUPPORTED_LANGUAGES } from '../config/constants.js';

export function useTextToSpeech(playbackSpeed = 1) {
  const [playingId, setPlayingId] = useState(null);

  const handleToggleSpeech = (itemId, textToRead, lang = 'English') => {
    if (playingId === itemId) {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      setPlayingId(null);
      return;
    }
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    setPlayingId(itemId);

    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(textToRead);
      const langMeta = SUPPORTED_LANGUAGES.find((l) => l.code === lang);
      utterance.lang = langMeta?.speechCode || 'en-NG';
      utterance.rate = playbackSpeed;
      utterance.onend = () => setPlayingId(null);
      utterance.onerror = () => setPlayingId(null);
      window.speechSynthesis.speak(utterance);
    } else {
      setTimeout(() => setPlayingId(null), 3000);
    }
  };

  return { playingId, handleToggleSpeech };
}