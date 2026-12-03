
const LANGUAGE_CODES = {
  English: 'en-NG',
  Hausa: 'ha',
  Yoruba: 'yo',
  Igbo: 'ig',
  Pidgin: 'pcm'
};

export async function translateText(
  text,
  sourceLang,
  targetLang,
  supabase
) {
  if (!text || typeof text !== 'string') {
    return text;
  }

  if (sourceLang === targetLang) {
    return text;
  }

  if (!supabase) {
    console.error('Supabase is not connected.');
    return text;
  }

  const source = LANGUAGE_CODES[sourceLang];
  const target = LANGUAGE_CODES[targetLang];

  // Skip languages that are not supported yet
  if (!source || !target) {
    console.warn(
      `Translation skipped: ${sourceLang} or ${targetLang} is not supported yet.`
    );
    return text;
  }

  try {
    const { data, error } = await supabase.functions.invoke(
      'translate-text',
      {
        body: {
          text,
          sourceLang: source,
          targetLang: target
        }
      }
    );

    if (error) {
      throw error;
    }

    if (!data?.translatedText) {
      console.error(
        'Translation response did not contain translatedText:',
        data
      );

      throw new Error(
        data?.error || 'No translated text was returned.'
      );
    }

    return data.translatedText;

  } catch (error) {
    console.error('LIDA translation error:', error);

    // Read the actual response returned by the Edge Function
    if (error?.context) {
      try {
        console.error(
          'FUNCTION ERROR CONTEXT:',
          error.context
        );

        const responseText = await error.context.clone().text();

        console.error(
          'FUNCTION ERROR RESPONSE:',
          responseText
        );

      } catch (detailsError) {
        console.error(
          'Could not read function error details:',
          detailsError
        );
      }
    }

    return text;
  }
}
