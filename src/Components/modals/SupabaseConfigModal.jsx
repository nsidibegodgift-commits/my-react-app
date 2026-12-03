
import { useState } from 'react';
import { Shield, X, Copy } from 'lucide-react';
import { SUPABASE_SQL_SCHEMA } from '../../config/sqlSchema.js';
import './SupabaseConfigModal.css';

export default function SupabaseConfigModal({
  config,
  onSave,
  onClose,
  isDark
}) {
  const [url, setUrl] = useState(
    config.url || 'https://acmhtopjhpzlonbzrvqb.supabase.co'
  );

  const [anonKey, setAnonKey] = useState(config.anonKey || '');
  const [copiedSql, setCopiedSql] = useState(false);

  const copySql = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2500);
  };

  return (
    <div
      className="supabase-modal-overlay"
      onClick={onClose}
    >
      <div
        className={`supabase-modal ${isDark ? 'dark-mode' : 'light-mode'}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="supabase-modal-header">
          <div className="supabase-modal-heading">
            <Shield className="supabase-modal-shield-icon" />

            <h3 className="supabase-modal-title">
              Supabase Setup & Updated SQL Schema
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="supabase-modal-close"
            aria-label="Close Supabase settings"
          >
            <X />
          </button>
        </div>

        {/* Supabase Configuration */}
        <div className="supabase-config-fields">

          <div className="supabase-field">
            <label htmlFor="supabase-url">
              Supabase Project URL
            </label>

            <input
              id="supabase-url"
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="supabase-input"
              placeholder="https://your-project.supabase.co"
            />
          </div>

          <div className="supabase-field">
            <label htmlFor="supabase-anon-key">
              Supabase Publishable Key (from your .env file)
            </label>

            <input
              id="supabase-anon-key"
              type="password"
              placeholder="sb_publishable_..."
              value={anonKey}
              onChange={(e) => setAnonKey(e.target.value)}
              className="supabase-input"
            />
          </div>

        </div>

        {/* SQL Schema */}
        <div className="supabase-schema-section">

          <div className="supabase-schema-header">
            <span className="supabase-schema-title">
              Updated SQL Schema (Run in Supabase SQL Editor)
            </span>

            <button
              type="button"
              onClick={copySql}
              className="supabase-copy-btn"
            >
              <Copy />
              {copiedSql ? 'Copied SQL!' : 'Copy Updated SQL'}
            </button>
          </div>

          <pre className="supabase-schema-code">
            {SUPABASE_SQL_SCHEMA}
          </pre>

        </div>

        {/* Modal Footer */}
        <div className="supabase-modal-footer">

          <button
            type="button"
            onClick={onClose}
            className="supabase-cancel-btn"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={() => onSave({ url, anonKey })}
            className="supabase-save-btn"
          >
            Save & Connect Supabase
          </button>

        </div>

      </div>
    </div>
  );
}
