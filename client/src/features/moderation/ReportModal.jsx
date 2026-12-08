import React, { useState, useEffect } from 'react';
import { moderationApi } from '../../api/adminApi.js';
import { IconClose, IconFlag } from '../../components/ui/Icons.jsx';

const REPORT_PRESETS = [
  'Spam / Solicitation',
  'Harassment or Abuse',
  'Misleading Information',
  'Inappropriate Behavior',
];

export function ReportModal({
  isOpen,
  onClose,
  targetType,
  targetId,
  targetLabel = 'Student',
  onSubmitted,
}) {
  const [selectedPreset, setSelectedPreset] = useState('');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setSelectedPreset('');
      setDetails('');
      setError(null);
      setSuccessMsg(null);
    }
  }, [isOpen, targetId, targetType]);

  if (!isOpen || !targetId) return null;

  const combinedReason = [selectedPreset, details.trim()]
    .filter(Boolean)
    .join(': ')
    .slice(0, 500);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!combinedReason) {
      setError('Please select a reason or describe the issue.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const res =
        targetType === 'conversation'
          ? await moderationApi.reportConversation(targetId, combinedReason)
          : await moderationApi.reportStudent(targetId, combinedReason);

      setSuccessMsg(res?.message || 'Report submitted. An Admin will review it shortly.');
      if (onSubmitted) onSubmitted(res?.report);
    } catch (err) {
      setError(err.message || 'Failed to submit report.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" style={{ zIndex: 1200 }}>
      <div
        className="modal-sheet"
        style={{
          maxWidth: '480px',
          padding: '1.75rem',
          background: '#ffffff',
          border: '1.5px solid #0F1B33',
          boxShadow: '4px 4px 0px #0F1B33',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: '1rem',
            borderBottom: '1px solid #e2e8f0',
            paddingBottom: '0.85rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <IconFlag size={18} color="#DC2626" />
            <div>
              <h2 style={{ fontSize: '1.15rem', fontWeight: '900', color: '#0F1B33', margin: 0 }}>
                Report {targetType === 'conversation' ? 'Conversation' : 'Student'}
              </h2>
              <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '2px 0 0 0' }}>
                Target: <strong style={{ color: '#0F1B33' }}>{targetLabel}</strong>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close report modal"
            style={{
              background: '#f8fafc',
              border: '1.5px solid #cbd5e1',
              color: '#475569',
              width: '32px',
              height: '32px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <IconClose size={16} />
          </button>
        </div>

        {successMsg ? (
          <div>
            <div
              style={{
                background: '#ECFDF5',
                border: '1px solid #A7F3D0',
                color: '#065F46',
                padding: '0.85rem 1rem',
                fontSize: '0.88rem',
                fontWeight: '600',
                marginBottom: '1rem',
              }}
            >
              {successMsg}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={onClose}
                style={{
                  padding: '0.55rem 1.25rem',
                  backgroundColor: '#0F1B33',
                  color: '#FFFFFF',
                  border: 'none',
                  fontWeight: '800',
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                }}
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <p style={{ fontSize: '0.82rem', color: '#475569', marginTop: 0, marginBottom: '0.75rem' }}>
              Admins see only the reported target and your reason — private message content is never exposed.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '0.9rem' }}>
              {REPORT_PRESETS.map((preset) => {
                const active = selectedPreset === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setSelectedPreset(active ? '' : preset)}
                    style={{
                      padding: '4px 10px',
                      fontSize: '0.76rem',
                      fontWeight: '700',
                      border: active ? '1.5px solid #DC2626' : '1px solid #CBD5E1',
                      backgroundColor: active ? '#FEF2F2' : '#F8FAFC',
                      color: active ? '#B91C1C' : '#334155',
                      cursor: 'pointer',
                    }}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>

            <label style={{ display: 'block', marginBottom: '0.85rem' }}>
              <span style={{ display: 'block', fontSize: '0.78rem', fontWeight: '800', color: '#0F1B33', marginBottom: '4px' }}>
                Details (optional if preset selected)
              </span>
              <textarea
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                maxLength={500}
                rows={3}
                placeholder="Describe what happened..."
                style={{
                  width: '100%',
                  padding: '0.6rem 0.75rem',
                  border: '1.5px solid #CBD5E1',
                  fontSize: '0.86rem',
                  fontFamily: 'inherit',
                  resize: 'vertical',
                  boxSizing: 'border-box',
                }}
              />
              <span style={{ display: 'block', textAlign: 'right', fontSize: '0.72rem', color: '#64748B', marginTop: '2px' }}>
                {combinedReason.length}/500
              </span>
            </label>

            {error && (
              <div
                style={{
                  background: '#FEF2F2',
                  border: '1px solid #FECACA',
                  color: '#B91C1C',
                  padding: '0.6rem 0.8rem',
                  fontSize: '0.82rem',
                  fontWeight: '600',
                  marginBottom: '0.9rem',
                }}
              >
                {error}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                style={{
                  padding: '0.55rem 1rem',
                  backgroundColor: '#FFFFFF',
                  color: '#0F1B33',
                  border: '1.5px solid #CBD5E1',
                  fontWeight: '700',
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || !combinedReason}
                style={{
                  padding: '0.55rem 1.25rem',
                  backgroundColor: '#DC2626',
                  color: '#FFFFFF',
                  border: '1.5px solid #0F1B33',
                  fontWeight: '800',
                  fontSize: '0.84rem',
                  cursor: submitting || !combinedReason ? 'not-allowed' : 'pointer',
                  opacity: submitting || !combinedReason ? 0.6 : 1,
                }}
              >
                {submitting ? 'Submitting...' : 'Submit Report'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

