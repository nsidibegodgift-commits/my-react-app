
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Monitor
} from 'lucide-react';

import { formatCallTime } from '../../utils/format.js';
import './CallOverlay.css';

export default function CallOverlay({ call }) {
  const { activeCall, localVideoRef } = call;

  if (!activeCall) return null;

  return (
    <div className="call-overlay">

      {/* Call information */}
      <div className="call-header">
        <span className="call-type-badge">
          {activeCall.type === 'voice'
            ? 'Encrypted Voice Call'
            : activeCall.type === 'group'
            ? 'Group Call'
            : 'Encrypted Video Call'}
        </span>

        <h2 className="call-target-name">
          {activeCall.targetName}
        </h2>

        <p className="call-duration">
          {formatCallTime(activeCall.durationSec)}
        </p>
      </div>

      {/* Video display */}
      <div className="call-video-container">
        <video
          ref={localVideoRef}
          autoPlay
          playsInline
          muted
          className="call-video"
        />

        {activeCall.isCameraOff && (
          <div className="call-camera-off">
            <div className="call-avatar">
              {activeCall.targetName?.[0] || '?'}
            </div>
          </div>
        )}
      </div>

      {/* Call controls */}
      <div className="call-controls">

        <button
          type="button"
          onClick={call.toggleMute}
          className={`call-control-btn ${
            activeCall.isMuted ? 'call-control-active' : ''
          }`}
          title="Mute / Unmute"
          aria-label="Mute or unmute microphone"
        >
          {activeCall.isMuted ? (
            <MicOff className="call-control-icon" />
          ) : (
            <Mic className="call-control-icon" />
          )}
        </button>

        <button
          type="button"
          onClick={call.toggleCamera}
          className={`call-control-btn ${
            activeCall.isCameraOff ? 'call-control-active' : ''
          }`}
          title="Camera On / Off"
          aria-label="Turn camera on or off"
        >
          {activeCall.isCameraOff ? (
            <VideoOff className="call-control-icon" />
          ) : (
            <Video className="call-control-icon" />
          )}
        </button>

        <button
          type="button"
          onClick={call.toggleScreenShare}
          className={`call-control-btn ${
            activeCall.isScreenSharing ? 'call-screen-sharing' : ''
          }`}
          title="Share Screen"
          aria-label="Share screen"
        >
          <Monitor className="call-control-icon" />
        </button>

        <button
          type="button"
          onClick={call.endCall}
          className="call-end-btn"
        >
          End Call
        </button>

      </div>
    </div>
  );
}
