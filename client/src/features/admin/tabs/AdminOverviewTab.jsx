import React from 'react';
import {
  CardCornerBrackets,
  CircularGauge,
  SteppedCapacityBar,
} from '../../dashboard/ArchitecturalGraphics.jsx';
import {
  IconUsers,
  IconProjects,
  IconFlag,
  IconCheck,
} from '../../../components/ui/Icons.jsx';

export function AdminOverviewTab({ metrics, auditLogs, loading, onSyncTelemetry }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      <div
        style={{
          background: '#FFFFFF',
          border: '1.5px solid #0F1B33',
          padding: '1.75rem 2rem',
          boxShadow: '3px 3px 0px #0F1B33',
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '2rem',
          flexWrap: 'wrap',
        }}
      >
        <CardCornerBrackets corners={['topLeft', 'bottomLeft']} color="#1F4FE0" size={14} thickness={2.5} />
        <CardCornerBrackets corners={['topRight']} color="#F59E0B" size={14} thickness={2.5} />

        <div style={{ flex: 1, minWidth: '300px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span style={{ color: '#F59E0B', fontSize: '0.85rem' }}>◆</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', fontWeight: '800', letterSpacing: '0.08em', color: '#1F4FE0' }}>
              CAMPUS GOVERNANCE & TELEMETRY
            </span>
          </div>
          <h1 style={{ fontSize: '2.1rem', fontWeight: '900', color: '#0F1B33', margin: '0 0 0.5rem 0', letterSpacing: '-0.02em' }}>
            Platform Control <span style={{ color: '#1F4FE0' }}>Center</span>
          </h1>
          <p style={{ margin: 0, color: '#475569', fontSize: '0.95rem', maxWidth: '640px', lineHeight: 1.5 }}>
            Real-time student matching telemetry, university project governance, and safety moderation queues.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', flexWrap: 'wrap' }}>
          <div style={{ textAlign: 'center' }}>
            <CircularGauge percentage={metrics.systemHealth} size={88} strokeWidth={8} color={metrics.healthColor} />
            <div style={{ fontSize: '0.75rem', fontWeight: '800', color: '#475569', marginTop: '6px', fontFamily: 'var(--font-mono)' }}>
              SYSTEM HEALTH
            </div>
          </div>

          <button
            onClick={onSyncTelemetry}
            disabled={loading}
            type="button"
            style={{
              padding: '0.65rem 1.25rem',
              backgroundColor: '#FFFFFF',
              color: '#0F1B33',
              border: '1.5px solid #0F1B33',
              boxShadow: '2px 2px 0px #0F1B33',
              fontWeight: '800',
              fontSize: '0.84rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            ↻ {loading ? 'Syncing...' : 'Sync Telemetry'}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}>
        <div style={{ background: '#FFFFFF', border: '1.5px solid #0F1B33', padding: '1.25rem', boxShadow: '2px 2px 0px #0F1B33' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: '800', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Registered Students
            </span>
            <IconUsers size={18} color="#1F4FE0" />
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: '900', color: '#0F1B33', lineHeight: 1.1, marginBottom: '0.65rem' }}>
            {metrics.totalAccounts}
          </div>
          <SteppedCapacityBar
            totalSegments={5}
            filledSegments={Math.min(5, Math.max(1, Math.round((metrics.verifiedAccounts / (metrics.totalAccounts || 1)) * 5)))}
            color="#1F4FE0"
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: '700', color: '#64748B', marginTop: '6px' }}>
            <span>{metrics.verifiedAccounts} Verified</span>
            <span>{metrics.unverifiedAccounts} Unverified</span>
          </div>
        </div>

        <div style={{ background: '#FFFFFF', border: '1.5px solid #0F1B33', padding: '1.25rem', boxShadow: '2px 2px 0px #0F1B33' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: '800', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Campus Projects
            </span>
            <IconProjects size={18} color="#F59E0B" />
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: '900', color: '#0F1B33', lineHeight: 1.1, marginBottom: '0.65rem' }}>
            {metrics.totalProjects}
          </div>
          <SteppedCapacityBar
            totalSegments={5}
            filledSegments={Math.min(5, Math.max(1, Math.round((metrics.openProjects / (metrics.totalProjects || 1)) * 5)))}
            color="#F59E0B"
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: '700', color: '#64748B', marginTop: '6px' }}>
            <span>{metrics.openProjects} Open</span>
            <span>{metrics.closedProjects} Closed</span>
          </div>
        </div>

        <div style={{ background: '#FFFFFF', border: '1.5px solid #0F1B33', padding: '1.25rem', boxShadow: '2px 2px 0px #0F1B33' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: '800', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Safety & Reports Queue
            </span>
            <IconFlag size={18} color="#EA580C" />
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: '900', color: metrics.pendingReports > 0 ? '#EA580C' : '#0F1B33', lineHeight: 1.1, marginBottom: '0.65rem' }}>
            {metrics.totalReports}
          </div>
          <SteppedCapacityBar
            totalSegments={5}
            filledSegments={metrics.pendingReports > 0 ? 5 : 0}
            color="#EA580C"
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: '700', color: '#64748B', marginTop: '6px' }}>
            <span>{metrics.pendingReports} Pending Review</span>
            <span>{metrics.reviewedReports} Resolved</span>
          </div>
        </div>

        <div style={{ background: '#FFFFFF', border: '1.5px solid #0F1B33', padding: '1.25rem', boxShadow: '2px 2px 0px #0F1B33' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: '800', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Matching Engine Health
            </span>
            <IconCheck size={18} color="#059669" />
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: '900', color: metrics.matchingHealth >= 90 ? '#059669' : '#D97706', lineHeight: 1.1, marginBottom: '0.65rem' }}>
            {metrics.matchingHealth}%
          </div>
          <SteppedCapacityBar totalSegments={5} filledSegments={Math.round((metrics.matchingHealth / 100) * 5)} color={metrics.matchingHealth >= 90 ? '#059669' : '#D97706'} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: '700', color: '#64748B', marginTop: '6px' }}>
            <span>Rule Engine: Active</span>
            <span>Socket: Live</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(440px, 1fr))', gap: '1.5rem' }}>
        <div style={{ background: '#FFFFFF', border: '1.5px solid #0F1B33', padding: '1.5rem', boxShadow: '2px 2px 0px #0F1B33' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: '900', color: '#0F1B33', margin: 0 }}>
              Most Demanded Skills on Campus
            </h3>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: '#64748B', fontWeight: '700' }}>
              PROJECT FREQUENCY
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {metrics.topSkills.length === 0 ? (
              <p style={{ color: '#64748B', fontSize: '0.88rem' }}>No skills tracked yet.</p>
            ) : (
              metrics.topSkills.map((s) => (
                <div key={s.skill}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: '800', marginBottom: '4px' }}>
                    <span style={{ color: '#0F1B33' }}>{s.skill}</span>
                    <span style={{ color: '#1F4FE0', fontFamily: 'var(--font-mono)' }}>{s.count} projects</span>
                  </div>
                  <div style={{ height: '8px', backgroundColor: '#EEF2F6', border: '1px solid #CBD5E1', width: '100%', position: 'relative' }}>
                    <div
                      style={{
                        height: '100%',
                        backgroundColor: '#1F4FE0',
                        width: `${Math.min(100, (s.count / Math.max(1, metrics.totalProjects)) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div style={{ background: '#FFFFFF', border: '1.5px solid #0F1B33', padding: '1.5rem', boxShadow: '2px 2px 0px #0F1B33' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: '900', color: '#0F1B33', margin: 0 }}>
              Governance Session Audit Feed
            </h3>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: '#64748B', fontWeight: '700' }}>
              CHRONOLOGICAL
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '280px', overflowY: 'auto' }}>
            {auditLogs.map((log) => (
              <div
                key={log.id}
                style={{
                  padding: '0.65rem 0.85rem',
                  backgroundColor: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  borderLeft: '3px solid #1F4FE0',
                  fontSize: '0.82rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '800', color: '#0F1B33', marginBottom: '2px' }}>
                  <span>{log.action}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: '#64748B' }}>{log.timestamp}</span>
                </div>
                <p style={{ margin: 0, color: '#475569', fontSize: '0.8rem' }}>{log.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
