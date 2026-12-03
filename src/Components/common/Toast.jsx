
import { Sparkles } from 'lucide-react';
import './Toast.css';

export default function Toast({ message }) {
  if (!message) return null;

  return (
    <div className="toast-notification">
      <Sparkles className="toast-icon" />
      <span className="toast-message">{message}</span>
    </div>
  );
}
