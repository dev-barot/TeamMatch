import React, { useState, useEffect, useCallback } from 'react';
import { applicationApi } from '../../api/applicationApi.js';
import { matchingApi } from '../../api/matchingApi.js';
import { MatchScoreBadge } from '../matching/MatchScoreBadge.jsx';
import { IconClose, IconUsers, IconSpark, IconMessages, IconCheck, IconEmptyDraft, IconFlag } from '../../components/ui/Icons.jsx';
import { VerificationBadge } from '../../components/ui/VerificationBadge.jsx';
import { ReportModal } from '../moderation/ReportModal.jsx';

export function ManageApplicantsModal({
  project,
  onClose,
  onApplicantDecided,
  onMessageApplicant,
  applicationService = applicationApi,
  matchingService = matchingApi,
}) {
  const [activeTab, setActiveTab] = useState('applicants'); // 'applicants' | 'recommendations'
  const [applications, setApplications] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);
  const [inviteSuccessMsg, setInviteSuccessMsg] = useState(null);
  const [selectedPositions, setSelectedPositions] = useState({});
  const [reportTarget, setReportTarget] = useState(null);
  const [rejectingRemaining, setRejectingRemaining] = useState(false);

  const isAcceptedApp = (app) => String(app?.status || '').toLowerCase() === 'accepted';
  const isPendingApp = (app) => String(app?.status || '').toLowerCase() === 'pending';
  const isInvitedOrigin = (app) =>
    String(app?.origin || (app?.initiatedBy === 'creator' ? 'invited' : 'applied')).toLowerCase() === 'invited';

  const computedPositions = (project?.positions || []).map((pos) => {
    const headcount = pos.headcount || 1;
    const acceptedInList = applications.filter(
      (a) => isAcceptedApp(a) && a.specialty === pos.specialty,
    ).length;
    const baseFilled = pos.filledCount !== undefined
      ? pos.filledCount
      : pos.remaining !== undefined
        ? Math.max(0, headcount - pos.remaining)
        : 0;
    const filledCount = Math.max(baseFilled, acceptedInList);
    const remaining = Math.max(0, headcount - filledCount);
    return { ...pos, headcount, filledCount, remaining };
  });

  const filledPositionSpecialties = new Set(
    computedPositions.filter((pos) => pos.remaining === 0).map((pos) => pos.specialty),
  );

  const acceptedMembers = applications.filter(isAcceptedApp);

  const pendingForFilledPositions = applications.filter(
    (a) => isPendingApp(a) && !isInvitedOrigin(a) && filledPositionSpecialties.has(a.specialty),
  );

  const openPositions = computedPositions.filter((pos) => pos.remaining > 0);

  const fetchApplicants = useCallback(async () => {
    if (!project?.id) return;
    setLoading(true);
    try {
      const res = await applicationService.getProjectApplications(project.id);
      setApplications(res.applications || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch applicants.');
    } finally {
      setLoading(false);
    }
  }, [project?.id, applicationService]);

  const fetchRecommendations = useCallback(async () => {
    if (!project?.id) return;
    setLoading(true);
    try {
      const res = await matchingService.getMatchedCandidates(project.id);
      setCandidates(res.candidates || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch candidate recommendations.');
    } finally {
      setLoading(false);
    }
  }, [project?.id, matchingService]);

  useEffect(() => {
    if (activeTab === 'recommendations') {
      fetchRecommendations();
    } else {
      fetchApplicants();
    }
  }, [activeTab, fetchApplicants, fetchRecommendations]);

  const handleDecision = async (applicationId, decision) => {
    setActionLoading(applicationId);
    setError(null);

    try {
      await applicationService.decideApplication(applicationId, decision);
      await fetchApplicants();
      if (onApplicantDecided) onApplicantDecided();
    } catch (err) {
      setError(err.message || `Failed to ${decision} application.`);
    } finally {
      setActionLoading(null);
    }
  };

  const handleRejectRemaining = async () => {
    if (pendingForFilledPositions.length === 0) return;
    setRejectingRemaining(true);
    setError(null);
    try {
      await Promise.all(
        pendingForFilledPositions.map((a) =>
          applicationService.decideApplication(a.id, 'reject', 'position_filled'),
        ),
      );
      await fetchApplicants();
      if (onApplicantDecided) onApplicantDecided();
    } catch (err) {
      setError(err.message || 'Failed to reject remaining applications.');
    } finally {
      setRejectingRemaining(false);
    }
  };

  const handleInvite = async (studentId, specialty) => {
    setActionLoading(studentId);
    setError(null);
    setInviteSuccessMsg(null);

    try {
      await applicationService.inviteStudent(project.id, studentId, specialty, 'Invited based on AI matching recommendation.');
      setInviteSuccessMsg(`Invitation sent for open ${specialty} position!`);
      await fetchRecommendations();
    } catch (err) {
      setError(err.message || 'Failed to invite candidate.');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="modal-overlay" style={{ zIndex: 110 }}>
      <div className="modal-sheet" style={{ maxWidth: '780px', padding: '2rem', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', boxShadow: 'var(--shadow-lg)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: '800', color: '#0f172a', letterSpacing: '-0.02em', margin: 0 }}>Manage Applicants</h2>
            <p style={{ fontSize: '0.875rem', color: '#64748b', marginTop: '0.25rem', margin: '0.25rem 0 0 0' }}>
              Project: <span style={{ color: '#0f172a', fontWeight: '600' }}>{project?.title}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close applicants panel"
            style={{
              background: '#f8fafc',
              border: '1.5px solid var(--border)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--ink-muted)',
              width: '36px',
              height: '36px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <IconClose size={18} />
          </button>
        </div>

        {/* Tab switch */}
        <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', borderBottom: '2px solid var(--border-structural)' }}>
          <button
            type="button"
            onClick={() => setActiveTab('applicants')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: activeTab === 'applicants' ? '#ffffff' : 'transparent',
              border: '1.5px solid',
              borderColor: activeTab === 'applicants' ? 'var(--border-structural)' : 'transparent',
              borderBottom: activeTab === 'applicants' ? '2px solid #ffffff' : 'none',
              borderRadius: 'var(--radius-sm) var(--radius-sm) 0 0',
              padding: '8px 14px',
              fontSize: '0.88rem',
              fontWeight: '800',
              color: activeTab === 'applicants' ? 'var(--primary)' : 'var(--ink-muted)',
              cursor: 'pointer',
              marginBottom: '-2px',
            }}
          >
            <IconUsers size={16} />
            <span>Received Applicants ({applications.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('members')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: activeTab === 'members' ? '#ffffff' : 'transparent',
              border: '1.5px solid',
              borderColor: activeTab === 'members' ? 'var(--border-structural)' : 'transparent',
              borderBottom: activeTab === 'members' ? '2px solid #ffffff' : 'none',
              borderRadius: 'var(--radius-sm) var(--radius-sm) 0 0',
              padding: '8px 14px',
              fontSize: '0.88rem',
              fontWeight: '800',
              color: activeTab === 'members' ? '#059669' : 'var(--ink-muted)',
              cursor: 'pointer',
              marginBottom: '-2px',
            }}
          >
            <IconCheck size={15} />
            <span>Team Members ({acceptedMembers.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('recommendations')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: activeTab === 'recommendations' ? '#ffffff' : 'transparent',
              border: '1.5px solid',
              borderColor: activeTab === 'recommendations' ? 'var(--border-structural)' : 'transparent',
              borderBottom: activeTab === 'recommendations' ? '2px solid #ffffff' : 'none',
              borderRadius: 'var(--radius-sm) var(--radius-sm) 0 0',
              padding: '8px 14px',
              fontSize: '0.88rem',
              fontWeight: '800',
              color: activeTab === 'recommendations' ? 'var(--primary)' : 'var(--ink-muted)',
              cursor: 'pointer',
              marginBottom: '-2px',
            }}
          >
            <IconSpark size={15} />
            <span>AI Recommendations</span>
          </button>
        </div>

        {error && (
          <div style={{
            background: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#b91c1c',
            padding: '0.75rem 1rem',
            borderRadius: '8px',
            marginBottom: '1rem',
            fontSize: '0.85rem',
            fontWeight: '500',
          }}>
            {error}
          </div>
        )}

        {inviteSuccessMsg && (
          <div style={{
            background: '#ecfdf5',
            border: '1px solid #a7f3d0',
            color: '#059669',
            padding: '0.75rem 1rem',
            borderRadius: '8px',
            marginBottom: '1rem',
            fontSize: '0.85rem',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}>
            <IconCheck size={14} color="#059669" />
            <span>{inviteSuccessMsg}</span>
          </div>
        )}

        {/* Positions Fill Overview */}
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
          {computedPositions.map((pos) => (
            <span
              key={pos.specialty}
              className="geo-tag"
              style={{
                background: pos.remaining === 0 ? '#fef2f2' : '#eff6ff',
                color: pos.remaining === 0 ? '#b91c1c' : '#1d4ed8',
                borderColor: pos.remaining === 0 ? '#fecaca' : '#bfdbfe',
              }}
            >
              {pos.specialty}: {pos.filledCount}/{pos.headcount} {pos.remaining === 0 ? '(Filled)' : `(${pos.remaining} remaining)`}
            </span>
          ))}
        </div>

        {/* Tab 1: Received Applicants */}
        {activeTab === 'applicants' && (
          loading ? (
            <p style={{ color: 'var(--ink-muted)', textAlign: 'center', padding: '2rem' }}>Loading applicants...</p>
          ) : applications.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', background: '#f8fafc', borderRadius: 'var(--radius-sm)', border: '1.5px dashed var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.5rem' }}>
                <IconEmptyDraft size={44} color="#94a3b8" />
              </div>
              <p style={{ color: 'var(--ink-muted)', fontSize: '0.95rem', margin: 0 }}>No applicants have applied to this project yet.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {pendingForFilledPositions.length > 0 && (
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '0.75rem',
                    padding: '0.75rem 1rem',
                    background: '#FFFBEB',
                    border: '1px solid #FDE68A',
                    borderRadius: 'var(--radius-sm)',
                  }}
                >
                  <span style={{ fontSize: '0.84rem', color: '#92400E', fontWeight: '600' }}>
                    {pendingForFilledPositions.length} pending application{pendingForFilledPositions.length === 1 ? '' : 's'} for filled position(s).
                  </span>
                  <button
                    type="button"
                    onClick={handleRejectRemaining}
                    disabled={rejectingRemaining}
                    style={{
                      padding: '0.4rem 0.9rem',
                      borderRadius: '6px',
                      background: '#FEF2F2',
                      border: '1px solid #FECACA',
                      color: '#B91C1C',
                      fontSize: '0.8rem',
                      fontWeight: '700',
                      cursor: rejectingRemaining ? 'not-allowed' : 'pointer',
                    }}
                  >
                    {rejectingRemaining ? 'Rejecting...' : `Reject Remaining Pending (${pendingForFilledPositions.length})`}
                  </button>
                </div>
              )}
              {applications.map((app) => {
                const isPosFull = filledPositionSpecialties.has(app.specialty);
                return (
                <div
                  key={app.id}
                  style={{
                    background: '#ffffff',
                    border: '1.5px solid var(--border)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '1.25rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '1rem',
                    boxShadow: 'var(--shadow-geo-sm)',
                  }}
                >
                  <div style={{ flex: 1, minWidth: '240px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.4rem', flexWrap: 'wrap' }}>
                      {app.applicant?.name && (
                        <span style={{ fontWeight: '800', fontSize: '1rem', color: 'var(--ink)' }}>
                          {app.applicant.name}
                        </span>
                      )}
                      {app.applicant && (
                        <VerificationBadge
                          isCampusVerified={app.applicant.isCampusVerified}
                          isEmailVerified={app.applicant.isEmailVerified}
                          compact
                        />
                      )}
                      <span style={{ fontWeight: '700', fontSize: '0.88rem', color: 'var(--ink-muted)' }}>Position: {app.specialty}</span>
                      <span className="geo-tag" style={{
                        background: app.status === 'Accepted' ? '#ecfdf5' : '#fffbeb',
                        color: app.status === 'Accepted' ? '#059669' : '#b45309',
                        borderColor: app.status === 'Accepted' ? '#a7f3d0' : '#fde68a',
                      }}>
                        {app.status === 'Accepted' ? 'Accepted Member' : app.status}
                      </span>
                    </div>

                    <p style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', margin: '0.2rem 0' }}>
                      Student ID: <code style={{ color: 'var(--primary)', background: '#eff6ff', padding: '1px 6px', borderRadius: '2px', fontFamily: 'var(--font-mono)' }}>{app.studentId}</code>
                    </p>

                    {app.applicant?.bio && (
                      <p style={{ fontSize: '0.82rem', color: '#475569', margin: '0.4rem 0 0.25rem 0', lineHeight: 1.45 }}>
                        {app.applicant.bio}
                      </p>
                    )}

                    {app.applicant?.skills?.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginTop: '0.35rem' }}>
                        {app.applicant.skills.map((skill) => (
                          <span
                            key={skill}
                            className="geo-tag"
                            style={{
                              background: '#eff6ff',
                              borderColor: '#bfdbfe',
                              color: '#1d4ed8',
                            }}
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}

                    {app.notes && (
                      <p style={{ fontSize: '0.85rem', color: 'var(--ink-muted)', marginTop: '0.35rem', fontStyle: 'italic', margin: '0.35rem 0 0 0' }}>
                        "{app.notes}"
                      </p>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                    {onMessageApplicant && (
                      <button
                        type="button"
                        onClick={() => onMessageApplicant({
                          id: app.studentId,
                          name: app.applicant?.name || 'Applicant',
                          specialty: app.specialty,
                        })}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '0.45rem 0.85rem',
                          borderRadius: 'var(--radius-sm)',
                          background: '#ffffff',
                          border: '1px solid var(--border)',
                          color: 'var(--primary)',
                          fontSize: '0.85rem',
                          fontWeight: '700',
                          cursor: 'pointer',
                        }}
                      >
                        <IconMessages size={14} />
                        <span>Message</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setReportTarget({ id: app.studentId, name: app.applicant?.name || 'Applicant' })}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '0.45rem 0.75rem',
                        borderRadius: 'var(--radius-sm)',
                        background: '#FEF2F2',
                        border: '1px solid #FECACA',
                        color: '#DC2626',
                        fontSize: '0.8rem',
                        fontWeight: '700',
                        cursor: 'pointer',
                      }}
                    >
                      <IconFlag size={13} />
                      <span>Report</span>
                    </button>

                    {isPendingApp(app) && isInvitedOrigin(app) && (
                      <span
                        className="geo-tag"
                        style={{
                          background: '#FFFBEB',
                          borderColor: '#FDE68A',
                          color: '#B45309',
                        }}
                      >
                        Awaiting Invite Response
                      </span>
                    )}

                    {isPendingApp(app) && !isInvitedOrigin(app) && (
                      <>
                        <button
                          onClick={() => handleDecision(app.id, 'reject')}
                          disabled={actionLoading === app.id}
                          style={{
                            padding: '0.45rem 0.9rem',
                            borderRadius: '6px',
                            background: '#fef2f2',
                            border: '1px solid #fecaca',
                            color: '#b91c1c',
                            fontSize: '0.85rem',
                            fontWeight: '600',
                            cursor: 'pointer',
                          }}
                        >
                          Reject
                        </button>
                        <button
                          onClick={() => handleDecision(app.id, 'accept')}
                          disabled={actionLoading === app.id || isPosFull}
                          style={{
                            padding: '0.45rem 1.1rem',
                            borderRadius: '6px',
                            background: isPosFull ? '#E2E8F0' : '#059669',
                            border: 'none',
                            color: isPosFull ? '#64748B' : '#ffffff',
                            fontSize: '0.85rem',
                            fontWeight: '700',
                            cursor: actionLoading === app.id || isPosFull ? 'not-allowed' : 'pointer',
                            boxShadow: isPosFull ? 'none' : '0 2px 6px rgba(5, 150, 105, 0.25)',
                          }}
                        >
                          {isPosFull ? 'Position Full' : 'Accept Member'}
                        </button>
                      </>
                    )}
                  </div>
                </div>
                );
              })}
            </div>
          )
        )}

        {/* Tab 2: Accepted Team Members */}
        {activeTab === 'members' && (
          loading ? (
            <p style={{ color: 'var(--ink-muted)', textAlign: 'center', padding: '2rem' }}>Loading team members...</p>
          ) : acceptedMembers.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', background: '#f8fafc', borderRadius: 'var(--radius-sm)', border: '1.5px dashed var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.5rem' }}>
                <IconEmptyDraft size={44} color="#94a3b8" />
              </div>
              <p style={{ color: 'var(--ink-muted)', fontSize: '0.95rem', margin: 0 }}>No members accepted yet. Accept applicants or invite recommended students!</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {acceptedMembers.map((member) => (
                <div
                  key={member.id}
                  style={{
                    background: '#ffffff',
                    border: '1.5px solid #A7F3D0',
                    borderRadius: 'var(--radius-sm)',
                    padding: '1.15rem 1.25rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '1rem',
                    boxShadow: 'var(--shadow-geo-sm)',
                  }}
                >
                  <div style={{ flex: 1, minWidth: '240px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem', flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: '800', fontSize: '1rem', color: 'var(--ink)' }}>
                        {member.applicant?.name || 'Team Member'}
                      </span>
                      {member.applicant && (
                        <VerificationBadge
                          isCampusVerified={member.applicant.isCampusVerified}
                          isEmailVerified={member.applicant.isEmailVerified}
                          compact
                        />
                      )}
                      <span className="geo-tag" style={{ background: '#ecfdf5', color: '#059669', borderColor: '#a7f3d0' }}>
                        {member.specialty}
                      </span>
                    </div>
                    {member.applicant?.skills?.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginTop: '0.35rem' }}>
                        {member.applicant.skills.map((skill) => (
                          <span key={skill} className="geo-tag" style={{ background: '#eff6ff', borderColor: '#bfdbfe', color: '#1d4ed8' }}>
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                    {onMessageApplicant && (
                      <button
                        type="button"
                        onClick={() => onMessageApplicant({
                          id: member.studentId,
                          name: member.applicant?.name || 'Team Member',
                          specialty: member.specialty,
                        })}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '0.45rem 0.85rem',
                          borderRadius: 'var(--radius-sm)',
                          background: '#ffffff',
                          border: '1px solid var(--border)',
                          color: 'var(--primary)',
                          fontSize: '0.85rem',
                          fontWeight: '700',
                          cursor: 'pointer',
                        }}
                      >
                        <IconMessages size={14} />
                        <span>Message</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setReportTarget({ id: member.studentId, name: member.applicant?.name || 'Team Member' })}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '0.45rem 0.75rem',
                        borderRadius: 'var(--radius-sm)',
                        background: '#FEF2F2',
                        border: '1px solid #FECACA',
                        color: '#DC2626',
                        fontSize: '0.8rem',
                        fontWeight: '700',
                        cursor: 'pointer',
                      }}
                    >
                      <IconFlag size={13} />
                      <span>Report</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {/* Tab 3: AI Candidate Recommendations */}
        {activeTab === 'recommendations' && (
          loading ? (
            <p style={{ color: 'var(--ink-muted)', textAlign: 'center', padding: '2rem' }}>Computing explainable AI recommendations...</p>
          ) : candidates.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', background: '#f8fafc', borderRadius: 'var(--radius-sm)', border: '1.5px dashed var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.5rem' }}>
                <IconEmptyDraft size={44} color="#94a3b8" />
              </div>
              <p style={{ color: 'var(--ink-muted)', fontSize: '0.95rem', margin: 0 }}>
                {project?.allowedDomain
                  ? `No matching @${project.allowedDomain} candidates found right now.`
                  : 'No matching candidates found right now.'}
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {candidates.map(({ student: cand, match }) => {
                const candidateSpecialty = cand.profile?.specialty || '';
                const exactOpenMatch = openPositions.find((p) => p.specialty === candidateSpecialty);
                const fallbackRole = openPositions[0]?.specialty || candidateSpecialty || '';
                const inviteSpecialty = selectedPositions[cand.id] || (exactOpenMatch ? exactOpenMatch.specialty : fallbackRole);
                const isSpecialtyMismatch = Boolean(candidateSpecialty && inviteSpecialty && candidateSpecialty !== inviteSpecialty);

                return (
                <div
                  key={cand.id}
                  style={{
                    background: '#ffffff',
                    border: '1.5px solid var(--border)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '1.25rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '1rem',
                    boxShadow: 'var(--shadow-geo-sm)',
                  }}
                >
                  <div style={{ flex: 1, minWidth: '240px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.4rem', flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: '800', fontSize: '1.05rem', color: 'var(--ink)' }}>{cand.name}</span>
                      <VerificationBadge
                        isCampusVerified={cand.isCampusVerified}
                        isEmailVerified={cand.isEmailVerified}
                        compact
                      />
                      <MatchScoreBadge match={match} />
                    </div>

                    <p style={{ fontSize: '0.85rem', color: 'var(--ink-muted)', marginBottom: '0.4rem', margin: '0 0 0.4rem 0' }}>
                      Specialty: <strong style={{ color: 'var(--ink)' }}>{cand.profile?.specialty || 'Generalist'}</strong> · Availability: {cand.profile?.weeklyAvailability || 10}h/w
                    </p>

                    {cand.profile?.bio && (
                      <p style={{ fontSize: '0.82rem', color: '#475569', margin: '0 0 0.4rem 0', lineHeight: 1.45 }}>
                        {cand.profile.bio}
                      </p>
                    )}

                    {cand.profile?.skills?.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginTop: '0.35rem' }}>
                        {cand.profile.skills.map((skill) => (
                          <span
                            key={skill}
                            className="geo-tag"
                            style={{
                              background: '#eff6ff',
                              borderColor: '#bfdbfe',
                              color: '#1d4ed8',
                            }}
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}

                    {openPositions.length > 0 && isSpecialtyMismatch && (
                      <div
                        role="note"
                        style={{
                          marginTop: '0.6rem',
                          padding: '0.4rem 0.65rem',
                          backgroundColor: '#FFFBEB',
                          border: '1px solid #FDE68A',
                          color: '#B45309',
                          fontSize: '0.78rem',
                          fontWeight: '600',
                          borderRadius: '4px',
                        }}
                      >
                        Note: {cand.name}&apos;s profile specialty is {candidateSpecialty} (not listed on this project) — inviting for open <strong>{inviteSpecialty}</strong> position.
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    {onMessageApplicant && (
                      <button
                        type="button"
                        onClick={() => onMessageApplicant({
                          id: cand.id,
                          name: cand.name || 'Candidate',
                          specialty: cand.profile?.specialty || 'General',
                        })}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '0.45rem 0.85rem',
                          borderRadius: 'var(--radius-sm)',
                          background: '#ffffff',
                          border: '1px solid var(--border)',
                          color: 'var(--primary)',
                          fontSize: '0.85rem',
                          fontWeight: '700',
                          cursor: 'pointer',
                        }}
                      >
                        <IconMessages size={14} />
                        <span>Message</span>
                      </button>
                    )}

                    {openPositions.length > 1 && (
                      <select
                        aria-label={`Invite role for ${cand.name}`}
                        value={inviteSpecialty}
                        onChange={(e) => setSelectedPositions((prev) => ({ ...prev, [cand.id]: e.target.value }))}
                        style={{
                          padding: '0.45rem 0.6rem',
                          borderRadius: '6px',
                          border: '1px solid #cbd5e1',
                          fontSize: '0.82rem',
                          fontWeight: '600',
                          color: '#0f172a',
                          background: '#ffffff',
                        }}
                      >
                        {openPositions.map((pos) => (
                          <option key={pos.specialty} value={pos.specialty}>
                            {pos.specialty}
                          </option>
                        ))}
                      </select>
                    )}

                    <button
                      type="button"
                      onClick={() => handleInvite(cand.id, inviteSpecialty)}
                      disabled={actionLoading === cand.id || openPositions.length === 0}
                      style={{
                        padding: '0.45rem 1.1rem',
                        borderRadius: '6px',
                        background: openPositions.length === 0 ? '#94a3b8' : '#2563eb',
                        color: '#ffffff',
                        fontWeight: '700',
                        fontSize: '0.85rem',
                        border: 'none',
                        cursor: openPositions.length === 0 ? 'not-allowed' : 'pointer',
                        boxShadow: openPositions.length === 0 ? 'none' : '0 2px 6px rgba(37, 99, 235, 0.25)',
                      }}
                    >
                      {openPositions.length === 0 ? 'Project Full' : actionLoading === cand.id ? 'Inviting...' : 'Invite to Team →'}
                    </button>
                  </div>
                </div>
                );
              })}
            </div>
          )
        )}
      </div>

      <ReportModal
        isOpen={Boolean(reportTarget)}
        onClose={() => setReportTarget(null)}
        targetType="student"
        targetId={reportTarget?.id}
        targetLabel={reportTarget?.name || 'Applicant'}
      />
    </div>
  );
}
