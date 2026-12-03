
import { useState, useRef, useEffect } from 'react';

export function useCall({ triggerToast }) {
  const [activeCall, setActiveCall] = useState(null);

  const localVideoRef = useRef(null);
  const localStreamRef = useRef(null);
  const screenStreamRef = useRef(null);

  const isInCall = Boolean(activeCall);

  const stopStream = (stream) => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }
  };

  const startCall = async (type, target) => {
    if (!target || activeCall) return;

    if (!navigator.mediaDevices?.getUserMedia) {
      triggerToast('Your browser does not support camera or microphone access.');
      return;
    }

    setActiveCall({
      type,
      targetName: target.name,
      avatar: target.avatar,
      isMuted: false,
      isCameraOff: type === 'voice',
      isScreenSharing: false,
      durationSec: 0,
      isConnected: false
    });

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: type !== 'voice'
      });

      localStreamRef.current = stream;

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      setActiveCall((prev) =>
        prev
          ? { ...prev, isConnected: true }
          : null
      );

      triggerToast('Microphone and camera connected.');
    } catch (error) {
      console.error('Call permission error:', error);

      setActiveCall(null);
      stopStream(localStreamRef.current);
      localStreamRef.current = null;

      triggerToast(
        'Could not access your microphone or camera. Check browser permissions.'
      );
    }
  };

  const toggleMute = () => {
    const stream = localStreamRef.current;

    if (!stream) {
      triggerToast('Start a call first.');
      return;
    }

    const audioTracks = stream.getAudioTracks();

    if (!audioTracks.length) return;

    const shouldMute = audioTracks.some((track) => track.enabled);

    audioTracks.forEach((track) => {
      track.enabled = !shouldMute;
    });

    setActiveCall((prev) =>
      prev ? { ...prev, isMuted: shouldMute } : null
    );
  };

  const toggleCamera = () => {
    const stream = localStreamRef.current;

    if (!stream) {
      triggerToast('Start a video call first.');
      return;
    }

    const videoTracks = stream.getVideoTracks();

    if (!videoTracks.length) {
      triggerToast('Camera is not available in this call.');
      return;
    }

    const shouldTurnOff = videoTracks.some((track) => track.enabled);

    videoTracks.forEach((track) => {
      track.enabled = !shouldTurnOff;
    });

    setActiveCall((prev) =>
      prev
        ? { ...prev, isCameraOff: shouldTurnOff }
        : null
    );
  };

  const toggleScreenShare = async () => {
    if (!activeCall || !navigator.mediaDevices?.getDisplayMedia) {
      triggerToast('Screen sharing is not supported by this browser.');
      return;
    }

    if (screenStreamRef.current) {
      stopStream(screenStreamRef.current);
      screenStreamRef.current = null;

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = localStreamRef.current;
      }

      setActiveCall((prev) =>
        prev
          ? { ...prev, isScreenSharing: false }
          : null
      );

      triggerToast('Screen sharing stopped.');
      return;
    }

    try {
      const screenStream =
        await navigator.mediaDevices.getDisplayMedia({
          video: true
        });

      screenStreamRef.current = screenStream;

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = screenStream;
      }

      const screenTrack = screenStream.getVideoTracks()[0];

      if (screenTrack) {
        screenTrack.onended = () => {
          screenStreamRef.current = null;

          if (localVideoRef.current) {
            localVideoRef.current.srcObject = localStreamRef.current;
          }

          setActiveCall((prev) =>
            prev
              ? { ...prev, isScreenSharing: false }
              : null
          );
        };
      }

      setActiveCall((prev) =>
        prev
          ? { ...prev, isScreenSharing: true }
          : null
      );

      triggerToast('Screen sharing started.');
    } catch (error) {
      console.error('Screen sharing error:', error);
      triggerToast('Screen sharing cancelled or unavailable.');
    }
  };

  const endCall = () => {
    stopStream(screenStreamRef.current);
    stopStream(localStreamRef.current);

    screenStreamRef.current = null;
    localStreamRef.current = null;

    if (localVideoRef.current) {
      localVideoRef.current.srcObject = null;
    }

    setActiveCall(null);
    triggerToast('Call ended.');
  };

  useEffect(() => {
    if (!isInCall || !activeCall?.isConnected) return;

    const timer = setInterval(() => {
      setActiveCall((prev) =>
        prev
          ? { ...prev, durationSec: prev.durationSec + 1 }
          : null
      );
    }, 1000);

    return () => clearInterval(timer);
  }, [isInCall, activeCall?.isConnected]);

  useEffect(() => {
    return () => {
      stopStream(screenStreamRef.current);
      stopStream(localStreamRef.current);
    };
  }, []);

  return {
    activeCall,
    localVideoRef,
    startCall,
    toggleMute,
    toggleCamera,
    toggleScreenShare,
    endCall
  };
}
