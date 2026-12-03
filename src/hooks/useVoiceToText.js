import { useState, useRef } from 'react';
import { SUPPORTED_LANGUAGES } from '../config/constants.js';

export function useVoiceToText({ preferredLanguage, triggerToast }) {
  // 'composer' | 'chat' | `comment-${postId}` | null
  const [activeVoiceToTextTarget, setActiveVoiceToTextTarget] = useState(null);
  const recognitionRef = useRef(null);

  const toggleVoiceToText = (targetKey, onAppendText) => {
    if (activeVoiceToTextTarget === targetKey) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
      setActiveVoiceToTextTarget(null);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      triggerToast('Speech-to-Text is not supported in this browser. Try Chrome or Edge.');
      return;
    }

    const recognition = new SpeechRecognition();
    const langMeta = SUPPORTED_LANGUAGES.find((l) => l.code === preferredLanguage);
    recognition.lang = langMeta?.speechCode || 'en-NG';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setActiveVoiceToTextTarget(targetKey);
      triggerToast(`Listening in ${preferredLanguage}... Speak now.`);
    };
    recognition.onresult = (event) => {
      let spoken = '';
      for (let i = 0; i < event.results.length; i++) {
        spoken += event.results[i][0].transcript;
      }
      if (spoken.trim()) onAppendText(spoken.trim());
    };
    recognition.onerror = () => {
      setActiveVoiceToTextTarget(null);
      triggerToast('Could not hear microphone. Please check mic permissions.');
    };
    recognition.onend = () => setActiveVoiceToTextTarget(null);

    recognitionRef.current = recognition;
    recognition.start();
  };

  return { activeVoiceToTextTarget, toggleVoiceToText };
}