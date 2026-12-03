
import { useState, useEffect, useCallback } from 'react';
import { DEFAULT_LANGUAGE } from '../config/constants.js';

export function useLanguageSettings(currentUser) {
  const [preferredLanguage, setPreferredLanguage] = useState(DEFAULT_LANGUAGE);
  const [composerLang, setComposerLang] = useState(DEFAULT_LANGUAGE);
  const [autoTranslate, setAutoTranslate] = useState(true);

  // Load the user's saved language when they log in.
  useEffect(() => {
    const userLanguage =
      currentUser?.preferred_language || DEFAULT_LANGUAGE;

    setPreferredLanguage(userLanguage);
    setComposerLang(userLanguage);
  }, [currentUser?.id, currentUser?.preferred_language]);

  // Change the language used by the app and post composer.
  const changeLanguage = useCallback((lang) => {
    if (!lang || typeof lang !== 'string') return;

    setPreferredLanguage(lang);
    setComposerLang(lang);
  }, []);

  return {
    preferredLanguage,
    composerLang,
    setComposerLang,
    autoTranslate,
    setAutoTranslate,
    changeLanguage
  };
}
