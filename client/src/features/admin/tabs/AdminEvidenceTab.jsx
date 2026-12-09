import React, { useState, useMemo } from 'react';
import { IconUsers, IconProjects, IconCheck } from '../../../components/ui/Icons.jsx';

function bucketLabel(bucket) {
  if (bucket === 'same_campus') return 'Same Campus (@dau.ac.in)';
  if (bucket === 'public_email') return 'Public Domain (@gmail, etc.)';
  return 'External Institutional';
}

export function AdminEvidenceTab({
  evidence,
  loading = false,
  onRefresh,
  onExportToast,
}) {
  const [excludeDau, setExcludeDau] = useState(false);
  const [excludePublic, setExcludePublic] = useState(false);

  const computed = useMemo(() => {
    const allUsers = evidence?.users || [];
    const allProjects = evidence?.projects || [];
    const allFeedback = evidence?.feedback || [];

    const isIncludedBucket = (bucket) => {
      if (excludeDau && bucket === 'same_campus') return false;
      if (excludePublic && bucket === 'public_email') return false;
      return true;
    };

    const filteredUsers = allUsers.filter((u) => isIncludedBucket(u.originBucket));
    const filteredProjects = allProjects.filter((p) => isIncludedBucket(p.creatorBucket));
    const filteredFeedback = allFeedback.filter((f) => isIncludedBucket(f.originBucket));

    const sameCampusUsers = allUsers.filter((u) => u.originBucket === 'same_campus').length;
    const publicUsers = allUsers.filter((u) => u.originBucket === 'public_email').length;
    const externalInstitutionalUsers = allUsers.filter((u) => u.originBucket === 'external_institutional').length;
    const verifiedFilteredUsers = filteredUsers.filter((u) => u.isEmailVerified).length;
    const filteredApplications = filteredUsers.reduce((acc, u) => acc + (u.applicationCount || 0), 0);

    return {
      totalNonTeamUsers: allUsers.length,
      filteredUsers,
      filteredProjects,
      filteredFeedback,
      sameCampusUsers,
      publicUsers,
      externalInstitutionalUsers,
      verifiedFilteredUsers,
      filteredApplications,
    };
  }, [evidence, excludeDau, excludePublic]);

  const handleExportMarkdown = () => {
    const date = new Date().toISOString().slice(0, 10);
    const activeFilters = [
      'Always excluded: Admins, M8 seeded accounts, Team IDs (' + (evidence?.exclusions?.teamEmails || []).join(', ') + ')',
      `Same-campus (@dau.ac.in) excluded: ${excludeDau ? 'Yes' : 'No'}`,
      `Public domains (@gmail.com, etc.) excluded: ${excludePublic ? 'Yes' : 'No'}`,
    ];

    const feedbackLines = computed.filteredFeedback.length > 0
      ? computed.filteredFeedback.map(
          (fb) => `- **[${fb.rating}/5 · ${fb.category}]** (${fb.emailDomain || 'external'}, ${String(fb.createdAt || '').slice(0, 10)}): "${fb.comment}"`,
        )
      : ['- _No outside feedback recorded under current filter._'];

    const md = [
      `# Outside-User Evidence Snapshot (${date})`,
      '',
      '## Filter Configuration',
      ...activeFilters.map((line) => `- ${line}`),
      '',
      '## Adoption Summary',
      `- **Filtered Outside Accounts:** ${computed.filteredUsers.length} (${computed.verifiedFilteredUsers} email-verified)`,
      `- **Same-Campus (@dau.ac.in, excl. team):** ${computed.sameCampusUsers}`,
      `- **External Institutional Accounts:** ${computed.externalInstitutionalUsers}`,
      `- **Public Domain Accounts:** ${computed.publicUsers}`,
      `- **Projects Created by Filtered Outsiders:** ${computed.filteredProjects.length}`,
      `- **Applications Submitted by Filtered Outsiders:** ${computed.filteredApplications}`,
      `- **Team Accounts Excluded:** ${evidence?.exclusions?.teamExcludedCount ?? 0} | **Seeded Accounts Excluded:** ${evidence?.exclusions?.seedExcludedCount ?? 0}`,
      '',
      '## Collected Feedback',
      ...feedbackLines,
      '',
    ].join('\n');

    if (typeof window !== 'undefined' && typeof Blob !== 'undefined' && URL.createObjectURL) {
      const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `teammatch-evidence-${date}.md`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
    if (onExportToast) onExportToast('Evidence Markdown snapshot exported.');
  };

  const exclusions = evidence?.exclusions || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: '900', color: '#0F1B33', margin: '0 0 4px 0' }}>
            Outside-User Adoption & Feedback Evidence
          </h2>
          <p style={{ margin: 0, color: '#64748B', fontSize: '0.88rem' }}>
            Measures real external adoption (M9) while automatically excluding Admins, seeded accounts, and project team IDs.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            onClick={onRefresh}
            disabled={loading}
            type="button"
            style={{
              padding: '0.55rem 1rem',
              backgroundColor: '#FFFFFF',
              border: '1.5px solid #0F1B33',
              boxShadow: '2px 2px 0px #0F1B33',
              fontWeight: '800',
              fontSize: '0.84rem',
              cursor: 'pointer',
            }}
          >
            ↻ Refresh Metrics
          </button>
          <button
            onClick={handleExportMarkdown}
            type="button"
            style={{
              padding: '0.55rem 1.1rem',
              backgroundColor: '#1F4FE0',
              color: '#FFFFFF',
              border: '1.5px solid #0F1B33',
              boxShadow: '2px 2px 0px #0F1B33',
              fontWeight: '800',
              fontSize: '0.84rem',
              cursor: 'pointer',
            }}
          >
            Export Evidence Markdown
          </button>
        </div>
      </div>

      {/* Exclusions & Interactive Toggles */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '1.5px solid #0F1B33',
          padding: '1.15rem 1.25rem',
          boxShadow: '2px 2px 0px #0F1B33',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.85rem',
        }}
      >
        <div style={{ fontSize: '0.82rem', color: '#475569', fontWeight: '600' }}>
          <strong style={{ color: '#0F1B33' }}>Always Excluded:</strong>{' '}
          Admins ({exclusions.adminExcludedCount ?? 0}), Seeded M8 Accounts ({exclusions.seedExcludedCount ?? 0}), Team IDs ({exclusions.teamExcludedCount ?? 0}: {(exclusions.teamEmails || []).join(', ')})
        </div>

        <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap' }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '0.86rem', fontWeight: '800', color: '#0F1B33', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={excludeDau}
              onChange={(e) => setExcludeDau(e.target.checked)}
              aria-label="Exclude @dau.ac.in same-campus peers"
            />
            <span>Exclude @dau.ac.in (Same-Campus Peers)</span>
          </label>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '0.86rem', fontWeight: '800', color: '#0F1B33', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={excludePublic}
              onChange={(e) => setExcludePublic(e.target.checked)}
              aria-label="Exclude public email domains"
            />
            <span>Exclude Public Domains (@gmail.com, @outlook.com, @yahoo.com)</span>
          </label>
        </div>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
        <div style={{ background: '#FFFFFF', border: '1.5px solid #0F1B33', padding: '1.1rem', boxShadow: '2px 2px 0px #0F1B33' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', fontWeight: '800', color: '#475569', textTransform: 'uppercase' }}>
            <span>Filtered Outside Users</span>
            <IconUsers size={16} color="#1F4FE0" />
          </div>
          <div style={{ fontSize: '2rem', fontWeight: '900', color: '#0F1B33', margin: '0.35rem 0' }}>
            {computed.filteredUsers.length}
          </div>
          <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#64748B' }}>
            {computed.verifiedFilteredUsers} email-verified · {computed.sameCampusUsers} total @dau.ac.in peers
          </div>
        </div>

        <div style={{ background: '#FFFFFF', border: '1.5px solid #0F1B33', padding: '1.1rem', boxShadow: '2px 2px 0px #0F1B33' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', fontWeight: '800', color: '#475569', textTransform: 'uppercase' }}>
            <span>Projects by Outsiders</span>
            <IconProjects size={16} color="#F59E0B" />
          </div>
          <div style={{ fontSize: '2rem', fontWeight: '900', color: '#0F1B33', margin: '0.35rem 0' }}>
            {computed.filteredProjects.length}
          </div>
          <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#64748B' }}>
            {computed.filteredApplications} applications submitted by filtered accounts
          </div>
        </div>

        <div style={{ background: '#FFFFFF', border: '1.5px solid #0F1B33', padding: '1.1rem', boxShadow: '2px 2px 0px #0F1B33' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', fontWeight: '800', color: '#475569', textTransform: 'uppercase' }}>
            <span>Feedback Collected</span>
            <IconCheck size={16} color="#059669" />
          </div>
          <div style={{ fontSize: '2rem', fontWeight: '900', color: '#0F1B33', margin: '0.35rem 0' }}>
            {computed.filteredFeedback.length}
          </div>
          <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#64748B' }}>
            {computed.externalInstitutionalUsers} external campus · {computed.publicUsers} public domains
          </div>
        </div>
      </div>

      {/* Feedback & Outside Users Lists */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.25rem' }}>
        <div style={{ background: '#FFFFFF', border: '1.5px solid #0F1B33', padding: '1.25rem', boxShadow: '2px 2px 0px #0F1B33' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '900', color: '#0F1B33', margin: '0 0 0.85rem 0' }}>
            Submitted Student Feedback ({computed.filteredFeedback.length})
          </h3>
          {computed.filteredFeedback.length === 0 ? (
            <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748B' }}>
              No feedback entries match the current filter.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '320px', overflowY: 'auto' }}>
              {computed.filteredFeedback.map((fb) => (
                <div
                  key={fb.id}
                  style={{
                    padding: '0.75rem',
                    backgroundColor: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    borderLeft: '3px solid #1F4FE0',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', fontWeight: '800', color: '#0F1B33', marginBottom: '4px' }}>
                    <span>{fb.rating}/5 ★ · {fb.category}</span>
                    <span style={{ color: '#64748B', fontFamily: 'var(--font-mono)' }}>{fb.emailDomain || 'external'}</span>
                  </div>
                  <p style={{ margin: '0 0 4px 0', fontSize: '0.84rem', color: '#334155', lineHeight: 1.45 }}>
                    "{fb.comment}"
                  </p>
                  <div style={{ fontSize: '0.74rem', color: '#64748B', fontWeight: '700' }}>
                    {fb.studentName} · {bucketLabel(fb.originBucket)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ background: '#FFFFFF', border: '1.5px solid #0F1B33', padding: '1.25rem', boxShadow: '2px 2px 0px #0F1B33' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '900', color: '#0F1B33', margin: '0 0 0.85rem 0' }}>
            Filtered Outside Accounts ({computed.filteredUsers.length})
          </h3>
          {computed.filteredUsers.length === 0 ? (
            <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748B' }}>
              No external accounts match the active filter toggles yet.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', maxHeight: '320px', overflowY: 'auto' }}>
              {computed.filteredUsers.map((u) => (
                <div
                  key={u.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.6rem 0.75rem',
                    backgroundColor: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    fontSize: '0.82rem',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: '800', color: '#0F1B33' }}>{u.name}</div>
                    <div style={{ fontSize: '0.74rem', color: '#64748B' }}>
                      {u.emailDomain} · {u.specialty} · {u.projectCount ?? 0} {u.projectCount === 1 ? 'project' : 'projects'} · {u.applicationCount || 0} {u.applicationCount === 1 ? 'application' : 'applications'}
                    </div>
                  </div>
                  <span style={{ fontSize: '0.72rem', fontWeight: '800', color: u.isEmailVerified ? '#059669' : '#B45309' }}>
                    {u.isEmailVerified ? 'Verified' : 'Unverified'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
