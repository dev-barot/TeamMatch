import React from 'react';
import { IconWarning, IconClose, IconMail } from '../../../components/ui/Icons.jsx';
import { getEntitySkills } from '../tabs/adminMetrics.js';

export function ForceCloseProjectModal({
  project,
  reason,
  onReasonChange,
  closing,
  onClose,
  onConfirm,
}) {
  if (!project) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        backgroundColor: 'rgba(15, 27, 51, 0.65)',
        backdropFilter: 'blur(3px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '2px solid #0F1B33',
          boxShadow: '6px 6px 0px #0F1B33',
          maxWidth: '520px',
          width: '100%',
          padding: '2rem',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <IconWarning size={20} color="#DC2626" />
            <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '900', color: '#0F1B33' }}>
              Force Close Project
            </h3>
          </div>
          <button
            onClick={onClose}
            type="button"
            aria-label="Close force close modal"
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
          >
            <IconClose size={18} />
          </button>
        </div>

        <p style={{ fontSize: '0.92rem', color: '#334155', lineHeight: 1.5, marginBottom: '1.25rem' }}>
          Are you sure you want to forcibly terminate <strong>"{project.title}"</strong>?
          All pending applications will be immediately rejected with status "project_closed".
        </p>

        <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: '800', color: '#0F1B33', marginBottom: '6px' }}>
          Administrative Closure Reason:
        </label>
        <input
          type="text"
          value={reason}
          onChange={(e) => onReasonChange(e.target.value)}
          style={{
            width: '100%',
            padding: '0.65rem 0.85rem',
            border: '1.5px solid #0F1B33',
            fontSize: '0.88rem',
            marginBottom: '1.5rem',
            boxSizing: 'border-box',
            outline: 'none',
          }}
        />

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
          <button
            onClick={onClose}
            type="button"
            style={{
              padding: '0.65rem 1.25rem',
              backgroundColor: '#FFFFFF',
              color: '#0F1B33',
              border: '1.5px solid #0F1B33',
              fontWeight: '800',
              fontSize: '0.84rem',
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={closing}
            type="button"
            style={{
              padding: '0.65rem 1.5rem',
              backgroundColor: '#DC2626',
              color: '#FFFFFF',
              border: '1.5px solid #0F1B33',
              boxShadow: '2px 2px 0px #0F1B33',
              fontWeight: '800',
              fontSize: '0.84rem',
              cursor: 'pointer',
            }}
          >
            {closing ? 'Closing...' : 'Terminate Project'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function InspectProjectModal({ project, onClose }) {
  if (!project) return null;
  const pSkills = getEntitySkills(project);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        backgroundColor: 'rgba(15, 27, 51, 0.65)',
        backdropFilter: 'blur(3px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '2px solid #0F1B33',
          boxShadow: '6px 6px 0px #0F1B33',
          maxWidth: '620px',
          width: '100%',
          padding: '2rem',
          boxSizing: 'border-box',
          maxHeight: '90vh',
          overflowY: 'auto',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: '800', color: '#1F4FE0', backgroundColor: '#EFF6FF', padding: '2px 8px' }}>
              {project.category}
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: '#64748B' }}>
              #{project.id}
            </span>
          </div>
          <button
            onClick={onClose}
            type="button"
            aria-label="Close inspection modal"
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
          >
            <IconClose size={18} />
          </button>
        </div>

        <h2 style={{ fontSize: '1.5rem', fontWeight: '900', color: '#0F1B33', margin: '0 0 1rem 0' }}>
          {project.title}
        </h2>

        <p style={{ color: '#334155', fontSize: '0.92rem', lineHeight: 1.6, marginBottom: '1.25rem' }}>
          {project.description || 'No description provided.'}
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', backgroundColor: '#F8FAFC', padding: '1rem', border: '1px solid #E2E8F0', marginBottom: '1.25rem' }}>
          <div>
            <span style={{ fontSize: '0.75rem', fontWeight: '800', color: '#64748B', display: 'block' }}>WORKLOAD</span>
            <span style={{ fontSize: '0.9rem', fontWeight: '800', color: '#0F1B33' }}>{(project.commitmentLevel || project.workload || 'medium').toUpperCase()}</span>
          </div>
          <div>
            <span style={{ fontSize: '0.75rem', fontWeight: '800', color: '#64748B', display: 'block' }}>STATUS</span>
            <span style={{ fontSize: '0.9rem', fontWeight: '800', color: project.status === 'open' ? '#059669' : '#DC2626' }}>
              {(project.status || 'OPEN').toUpperCase()}
            </span>
          </div>
          <div>
            <span style={{ fontSize: '0.75rem', fontWeight: '800', color: '#64748B', display: 'block' }}>CREATOR</span>
            <span style={{ fontSize: '0.85rem', fontFamily: 'var(--font-mono)', color: '#0F1B33' }}>
              {project.creator?.name || project.creatorId || 'Unknown'}
            </span>
          </div>
          <div>
            <span style={{ fontSize: '0.75rem', fontWeight: '800', color: '#64748B', display: 'block' }}>SEATS FILLED</span>
            <span style={{ fontSize: '0.9rem', fontWeight: '800', color: '#0F1B33' }}>
              {Array.isArray(project.positions)
                ? `${project.positions.reduce((s, p) => s + (p.filledCount || 0), 0)} / ${project.positions.reduce((s, p) => s + (p.headcount || 0), 0)}`
                : (project.applicantCount || 0)}
            </span>
          </div>
        </div>

        {pSkills.length > 0 && (
          <div style={{ marginBottom: '1.5rem' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: '800', color: '#475569', display: 'block', marginBottom: '6px' }}>
              REQUIRED SKILLS
            </span>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {pSkills.map((s) => (
                <span key={s} style={{ padding: '3px 9px', backgroundColor: '#EEF2FF', border: '1px solid #C7D2FE', color: '#1E40AF', fontSize: '0.78rem', fontWeight: '700' }}>
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button
            onClick={onClose}
            type="button"
            style={{
              padding: '0.65rem 1.5rem',
              backgroundColor: '#0F1B33',
              color: '#FFFFFF',
              border: 'none',
              fontWeight: '800',
              fontSize: '0.84rem',
              cursor: 'pointer',
            }}
          >
            Close Inspection
          </button>
        </div>
      </div>
    </div>
  );
}

export function BroadcastComposerModal({
  isOpen,
  broadcastType,
  onTypeChange,
  title,
  onTitleChange,
  message,
  onMessageChange,
  onClose,
  onSubmit,
}) {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        backgroundColor: 'rgba(15, 27, 51, 0.65)',
        backdropFilter: 'blur(3px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '2px solid #0F1B33',
          boxShadow: '6px 6px 0px #0F1B33',
          maxWidth: '560px',
          width: '100%',
          padding: '2rem',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <IconMail size={20} color="#1F4FE0" />
            <h3 style={{ margin: 0, fontSize: '1.3rem', fontWeight: '900', color: '#0F1B33' }}>
              Dispatch Campus Broadcast
            </h3>
          </div>
          <button
            onClick={onClose}
            type="button"
            aria-label="Close broadcast modal"
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
          >
            <IconClose size={18} />
          </button>
        </div>

        <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '800', color: '#0F1B33', marginBottom: '4px' }}>
              Alert Priority / Category
            </label>
            <select
              value={broadcastType}
              onChange={(e) => onTypeChange(e.target.value)}
              style={{
                width: '100%',
                padding: '0.65rem 0.85rem',
                border: '1.5px solid #0F1B33',
                fontSize: '0.88rem',
                fontWeight: '700',
                outline: 'none',
                backgroundColor: '#FFFFFF',
              }}
            >
              <option value="info">General Information Notice</option>
              <option value="deadline">Semester Deadline Alert</option>
              <option value="urgent">Urgent Campus System Alert</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '800', color: '#0F1B33', marginBottom: '4px' }}>
              Announcement Headline
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Hackathon Team Formation Window Open"
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              style={{
                width: '100%',
                padding: '0.65rem 0.85rem',
                border: '1.5px solid #0F1B33',
                fontSize: '0.88rem',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '800', color: '#0F1B33', marginBottom: '4px' }}>
              Full Announcement Content
            </label>
            <textarea
              required
              rows={4}
              placeholder="Enter details for all students..."
              value={message}
              onChange={(e) => onMessageChange(e.target.value)}
              style={{
                width: '100%',
                padding: '0.65rem 0.85rem',
                border: '1.5px solid #0F1B33',
                fontSize: '0.88rem',
                fontFamily: 'var(--font-sans)',
                outline: 'none',
                boxSizing: 'border-box',
                resize: 'vertical',
              }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button
              onClick={onClose}
              type="button"
              style={{
                padding: '0.65rem 1.25rem',
                backgroundColor: '#FFFFFF',
                color: '#0F1B33',
                border: '1.5px solid #0F1B33',
                fontWeight: '800',
                fontSize: '0.84rem',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{
                padding: '0.65rem 1.6rem',
                backgroundColor: '#1F4FE0',
                color: '#FFFFFF',
                border: '1.5px solid #0F1B33',
                boxShadow: '2px 2px 0px #0F1B33',
                fontWeight: '800',
                fontSize: '0.84rem',
                cursor: 'pointer',
              }}
            >
              Publish to Campus
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
