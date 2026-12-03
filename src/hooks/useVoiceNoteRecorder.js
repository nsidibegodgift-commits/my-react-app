import { useState, useRef, useEffect } from 'react';
import { STORAGE_BUCKET } from '../config/constants.js';

export function useVoiceNoteRecorder({ supabase, currentUser, triggerToast, onVoiceNoteReady }) {
  const [recordingVoiceNoteTarget, setRecordingVoiceNoteTarget] = useState(null); // 'chat' | `comment-${postId}`
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);
  const secondsRef = useRef(0);

  // always call the newest version of the callback when a recording ends
  const onReadyRef = useRef(onVoiceNoteReady);
  useEffect(() => {
    onReadyRef.current = onVoiceNoteReady;
  });

  const startVoiceNoteRecording = async (targetKey) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        clearInterval(timerRef.current);
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const duration = secondsRef.current || 1;
        setRecordingVoiceNoteTarget(null);
        setRecordingSeconds(0);

        let voiceUrl = URL.createObjectURL(audioBlob);
        if (supabase) {
          try {
            const path = `voice-notes/${currentUser.id}-${Date.now()}.webm`;
            const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(path, audioBlob);
            if (!error) {
              const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);
              if (data?.publicUrl) voiceUrl = data.publicUrl;
            }
          } catch {}
        }

        await onReadyRef.current?.(targetKey, voiceUrl, duration);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecordingVoiceNoteTarget(targetKey);
      secondsRef.current = 1;
      setRecordingSeconds(1);
      timerRef.current = setInterval(() => {
        secondsRef.current += 1;
        setRecordingSeconds(secondsRef.current);
      }, 1000);
    } catch {
      triggerToast('Microphone permission is required to send a WhatsApp-style voice note.');
    }
  };

  const stopVoiceNoteRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  return { recordingVoiceNoteTarget, recordingSeconds, startVoiceNoteRecording, stopVoiceNoteRecording };
}