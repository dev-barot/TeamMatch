import React, { useState, useEffect } from 'react';
import { projectApi } from '../../api/projectApi.js';
import { applicationApi } from '../../api/applicationApi.js';
import { IconCourse, IconClose, IconCrown, IconUsers, IconMessages, IconFlag } from '../../components/ui/Icons.jsx';
import { VerificationBadge } from '../../components/ui/VerificationBadge.jsx';
import { ReportModal } from '../moderation/ReportModal.jsx';
import { formatCommitment } from '../../constants/projectOptions.js';

export function ProjectDetailsModal({
  project,
  currentUser,
  onClose,
  onProjectUpdated,
  onOpenApply,
  onOpenManageApplicants,
  onMessageCreator,
  applicationService = applicationApi,
  projectService = projectApi,
}) {
  const [closing, setClosing] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);
  const [responding, setResponding] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [reportOpen, setReportOpen] = useState(false);
  const [existingApp, setExistingApp] = useState(null);
  const [teamMembers, setTeamMembers] = useState([]);

  useEffect(() => {
    let ignore = false;
    async function loadCreatorMembers() {
      if (!project?.id || !currentUser?.id || project.creatorId !== currentUser.id) {
        setTeamMembers([]);
        return;
      }
      try {
        const res = await applicationService.getProjectApplications(project.id, { status: 'Accepted' });
        if (!ignore) setTeamMembers(res?.applications || []);
      } catch {
        if (!ignore) setTeamMembers([]);
      }
    }
    loadCreatorMembers();
    return () => {
      ignore = true;
    };
  }, [project?.id, project?.creatorId, currentUser?.id, applicationService]);

  useEffect(() => {
    let ignore = false;
    async function checkExistingApplication() {
      if (!project?.id || !currentUser?.id || project.creatorId === currentUser.id) {
        setExistingApp(null);
        return;
      }
      try {
        const res = await applicationService.getMyApplications();
        if (ignore) return;
        const active = (res?.applications || []).find((a) => {
          const s = String(a.status || '').toLowerCase();
          return a.projectId === project.id && (s === 'pending' || s === 'accepted');
        });
        setExistingApp(
          active
            ? {
                id: active.id,
                status: active.status,
                origin: active.origin || (active.initiatedBy === 'creator' ? 'invited' : 'applied'),
              }
            : null,
        );
      } catch {
        if (!ignore) setExistingApp(null);
      }
    }
    checkExistingApplication();
    return () => {
      ignore = true;
    };
  }, [project?.id, project?.creatorId, currentUser?.id, applicationService]);

  if (!project) return null;

  const isCreator = currentUser && project.creatorId === currentUser.id;
  const isClosed = project.status === 'closed';
  const appStatusNorm = String(existingApp?.status || '').toLowerCase();
  const isInvitedPending =
    appStatusNorm === 'pending' && String(existingApp?.origin || '').toLowerCase() === 'invited';

  const handleWithdraw = async () => {
    if (!existingApp?.id) return;
    const isAccepted = appStatusNorm === 'accepted';
    const confirmMsg = isAccepted
      ? 'Leave this team? Your seat will reopen for other applicants.'
      : 'Withdraw your application from this project?';
    if (!window.confirm(confirmMsg)) return;

    setWithdrawing(true);
    setErrorMessage('');
    try {
      const res = await applicationService.withdrawApplication(existingApp.id);
      setExistingApp(null);
      const updatedProject = res?.project ? { ...project, ...res.project } : project;
      if (onProjectUpdated) onProjectUpdated(updatedProject);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to withdraw.');
    } finally {
      setWithdrawing(false);
    }
  };

  const handleRespondInvitation = async (decision) => {
    if (!existingApp?.id) return;
    setResponding(true);
    setErrorMessage('');
    try {
      const res = await applicationService.respondToInvitation(existingApp.id, decision);
      if (decision === 'accept') {
        setExistingApp((prev) => (prev ? { ...prev, status: 'Accepted' } : null));
      } else {
        setExistingApp(null);
      }
      const updatedProject = res?.project ? { ...project, ...res.project } : project;
      if (onProjectUpdated) onProjectUpdated(updatedProject);
    } catch (err) {
      setErrorMessage(err.message || `Failed to ${decision === 'accept' ? 'accept' : 'decline'} invitation.`);
    } finally {
      setResponding(false);
    }
  };

  const handleCloseProject = async () => {
    if (!window.confirm('Are you sure you want to close this project? This action cannot be undone.')) {
      return;
    }

    setClosing(true);
    setErrorMessage('');
    try {
      const updated = await projectService.closeProject(project.id);
      if (onProjectUpdated) onProjectUpdated(updated ? { ...project, ...updated } : project);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to close project.');
    } finally {
      setClosing(false);
    }
  };

  return (
    <div className="modal-overlay" style={{ zIndex: 1000 }}>
      <div className="modal-sheet" style={{ maxWidth: '720px', padding: '1.75rem', background: '#ffffff', border: '1px solid #e2e8f0', boxShadow: 'var(--shadow-lg)' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
              <span style={{
                background: project.status === 'open' ? '#ecfdf5' : project.status === 'filled' ? '#fffbeb' : '#f1f5f9',
                color: project.status === 'open' ? '#059669' : project.status === 'filled' ? '#d97706' : '#64748b',
                border: `1px solid ${project.status === 'open' ? '#a7f3d0' : project.status === 'filled' ? '#fde68a' : '#e2e8f0'}`,
                padding: '3px 10px',
                borderRadius: 'var(--radius-full)',
                fontSize: '0.72rem',
                fontWeight: '700',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
              }}>
                {project.status}
              </span>
              <span style={{ fontSize: '0.82rem', color: '#64748b', fontWeight: '600' }}>
                {project.category}
              </span>
              {project.allowedDomain && (
                <span className="geo-tag" style={{
                  background: '#eff6ff',
                  borderColor: '#bfdbfe',
                  color: '#1e40af',
                }}>
                  @{project.allowedDomain} only
                </span>
              )}
              {project.courseTag && project.courseTag.courseCode && (
                <span className="geo-tag" style={{
                  background: '#eff6ff',
                  borderColor: '#bfdbfe',
                  color: '#1d4ed8',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                }}>
                  <IconCourse size={12} />
                  <span>{project.courseTag.courseCode} {project.courseTag.term && `(${project.courseTag.term})`}</span>
                </span>
              )}
            </div>

            <h1 style={{ fontSize: '1.75rem', fontWeight: '900', lineHeight: 1.25, color: '#0f172a', letterSpacing: '-0.02em' }}>
              {project.title}
            </h1>
            {project.creator && (
              <div style={{ marginTop: '0.45rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', fontSize: '0.82rem', color: '#475569', fontWeight: '600' }}>
                  <span>Posted by <strong style={{ color: '#0f172a' }}>{project.creator.name}</strong></span>
                  <VerificationBadge
                    isCampusVerified={project.creator.isCampusVerified}
                    isEmailVerified={project.creator.isEmailVerified}
                    compact
                  />
                </div>
                {project.creator.bio && (
                  <p style={{ margin: '0.35rem 0 0 0', fontSize: '0.82rem', color: '#475569', lineHeight: 1.45 }}>
                    {project.creator.bio}
                  </p>
                )}
              </div>
            )}
          </div>

          <button
            onClick={onClose}
            aria-label="Close modal"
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

        {errorMessage && (
          <div style={{
            background: '#fef2f2',
            border: '1px solid #fecaca',
            borderRadius: 'var(--radius-md)',
            padding: '0.75rem 1rem',
            color: '#b91c1c',
            fontSize: '0.85rem',
            fontWeight: '500',
            marginBottom: '1.5rem',
          }}>
            {errorMessage}
          </div>
        )}

        {/* Commitment & Meta Bar */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '1rem',
          padding: '1rem',
          background: '#f8fafc',
          borderRadius: 'var(--radius-md)',
          border: '1px solid #e2e8f0',
          marginBottom: '1.5rem',
        }}>
          <div>
            <span style={{ fontSize: '0.72rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: '700' }}>Commitment</span>
            <p style={{ fontSize: '0.95rem', fontWeight: '700', marginTop: '2px', color: '#0f172a' }}>
              {formatCommitment(project.commitmentLevel)}
            </p>
          </div>
          <div>
            <span style={{ fontSize: '0.72rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: '700' }}>Positions Open</span>
            {(() => {
              const openSeats = (project.positions || []).reduce((acc, p) => acc + ((p.headcount || 0) - (p.filledCount || 0)), 0);
              return (
                <p style={{ fontSize: '0.95rem', fontWeight: '700', marginTop: '2px', color: '#059669' }}>
                  {openSeats} {openSeats === 1 ? 'seat' : 'seats'} available
                </p>
              );
            })()}
          </div>
          <div>
            <span style={{ fontSize: '0.72rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: '700' }}>Posted</span>
            <p style={{ fontSize: '0.95rem', fontWeight: '600', marginTop: '2px', color: '#64748b' }}>
              {new Date(project.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Description */}
        <div style={{ marginBottom: '1.75rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '0.5rem', color: '#0f172a' }}>About the Project</h3>
          <p style={{ color: '#334155', fontSize: '0.92rem', lineHeight: 1.7, whiteSpace: 'pre-line' }}>
            {project.description}
          </p>
        </div>

        {/* Positions & Capacity */}
        <div style={{ marginBottom: '1.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: '700', color: '#0f172a' }}>Positions & Capacity</h3>
            <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
              Strict capacity limits enforced
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {(project.positions || []).map((pos) => {
              const filled = pos.filledCount ?? 0;
              const headcount = pos.headcount ?? 1;
              const percentage = Math.min(100, Math.round((filled / headcount) * 100));
              const isFull = filled >= headcount;

              return (
                <div
                  key={pos.id || pos.specialty}
                  style={{
                    padding: '1rem 1.25rem',
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: 'var(--radius-md)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontWeight: '700', fontSize: '0.95rem', color: '#0f172a' }}>{pos.specialty}</span>
                      {isFull && (
                        <span style={{
                          background: '#fef3c7',
                          color: '#92400e',
                          border: '1px solid #fde68a',
                          padding: '2px 6px',
                          borderRadius: 'var(--radius-sm)',
                          fontSize: '0.7rem',
                          fontWeight: '700',
                        }}>
                          FILLED
                        </span>
                      )}
                    </div>
                    <span style={{ fontSize: '0.85rem', color: '#475569' }}>
                      <strong style={{ color: '#0f172a' }}>{filled}</strong> of <strong style={{ color: '#0f172a' }}>{headcount}</strong> filled ({headcount - filled} open)
                    </span>
                  </div>

                  {/* Capacity Bar */}
                  <div style={{
                    width: '100%',
                    height: '6px',
                    background: '#e2e8f0',
                    borderRadius: 'var(--radius-full)',
                    overflow: 'hidden',
                  }}>
                    <div style={{
                      height: '100%',
                      width: `${percentage}%`,
                      background: isFull ? '#7c3aed' : 'var(--primary)',
                      borderRadius: 'var(--radius-full)',
                      transition: 'width 0.3s ease',
                    }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Required Skills */}
        <div style={{ marginBottom: '2rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '0.6rem', color: '#0f172a' }}>Required Tech Stack</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {(project.requiredSkills || []).map(skill => (
              <span
                key={skill}
                style={{
                  background: '#eff6ff',
                  border: '1px solid #bfdbfe',
                  color: '#1d4ed8',
                  padding: '4px 12px',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '0.82rem',
                  fontWeight: '600',
                }}
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* Creator-only: Accepted Team Members */}
        {isCreator && (
          <div style={{ marginBottom: '1.75rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '0.6rem', color: '#0f172a' }}>
              Accepted Team Members ({teamMembers.length})
            </h3>
            {teamMembers.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: '#64748b', margin: 0 }}>
                No team members accepted yet.
              </p>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {teamMembers.map((m) => (
                  <span
                    key={m.id}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      background: '#ecfdf5',
                      border: '1px solid #a7f3d0',
                      color: '#065f46',
                      padding: '5px 12px',
                      borderRadius: 'var(--radius-full)',
                      fontSize: '0.82rem',
                      fontWeight: '700',
                    }}
                  >
                    <span>{m.applicant?.name || 'Member'}</span>
                    <span style={{ opacity: 0.75 }}>· {m.specialty}</span>
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Creator Actions vs Student Application info */}
        <div style={{
          borderTop: '1px solid #e2e8f0',
          paddingTop: '1.25rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}>
          {isCreator ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div style={{ fontSize: '0.85rem', color: '#475569', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <IconCrown size={15} color="var(--primary)" />
                <span>You are the <strong>Creator</strong> of this project.</span>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <button
                  type="button"
                  onClick={() => onOpenManageApplicants && onOpenManageApplicants(project)}
                  className="btn-primary"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '0.65rem 1.25rem',
                    fontSize: '0.85rem',
                  }}
                >
                  <IconUsers size={15} />
                  <span>Manage Applicants</span>
                </button>
                {!isClosed && (
                  <button
                    type="button"
                    onClick={handleCloseProject}
                    disabled={closing}
                    className="btn-danger"
                    style={{
                      padding: '0.65rem 1.25rem',
                      fontSize: '0.85rem',
                      cursor: closing ? 'not-allowed' : 'pointer',
                    }}
                  >
                    {closing ? 'Closing...' : 'Close Project'}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div style={{ fontSize: '0.85rem', color: '#475569' }}>
                {isClosed
                  ? 'This project is closed.'
                  : isInvitedPending
                    ? 'You have been invited to join this team.'
                    : 'Ready to collaborate? Apply for an open position.'}
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                {currentUser && project.creatorId && (
                  <>
                    <button
                      type="button"
                      onClick={() => onMessageCreator && onMessageCreator({
                        id: project.creatorId,
                        name: project.creator?.name || 'Project Creator',
                        specialty: project.creator?.specialty || 'Creator',
                      })}
                      className="btn-secondary"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '0.65rem 1.25rem',
                        fontSize: '0.85rem',
                      }}
                    >
                      <IconMessages size={15} color="var(--primary)" />
                      <span>Message Creator</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setReportOpen(true)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '0.65rem 1rem',
                        background: '#FEF2F2',
                        border: '1px solid #FECACA',
                        borderRadius: 'var(--radius-md)',
                        color: '#DC2626',
                        fontWeight: '700',
                        fontSize: '0.82rem',
                        cursor: 'pointer',
                      }}
                    >
                      <IconFlag size={14} />
                      <span>Report Creator</span>
                    </button>
                  </>
                )}
                {appStatusNorm === 'accepted' ? (
                  <>
                    <span
                      style={{
                        padding: '0.65rem 1rem',
                        fontSize: '0.85rem',
                        fontWeight: '700',
                        background: '#ECFDF5',
                        border: '1px solid #A7F3D0',
                        color: '#059669',
                        borderRadius: 'var(--radius-md)',
                      }}
                    >
                      Team Member
                    </span>
                    <button
                      type="button"
                      onClick={handleWithdraw}
                      disabled={withdrawing}
                      style={{
                        padding: '0.65rem 1rem',
                        fontSize: '0.85rem',
                        fontWeight: '700',
                        background: '#FEF2F2',
                        border: '1px solid #FECACA',
                        color: '#DC2626',
                        borderRadius: 'var(--radius-md)',
                        cursor: withdrawing ? 'not-allowed' : 'pointer',
                      }}
                    >
                      {withdrawing ? 'Leaving...' : 'Leave Team'}
                    </button>
                  </>
                ) : isInvitedPending ? (
                  <>
                    <span
                      style={{
                        padding: '0.65rem 1rem',
                        fontSize: '0.85rem',
                        fontWeight: '700',
                        background: '#FFFBEB',
                        border: '1px solid #FDE68A',
                        color: '#B45309',
                        borderRadius: 'var(--radius-md)',
                      }}
                    >
                      Invited
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRespondInvitation('accept')}
                      disabled={responding}
                      className="btn-primary"
                      style={{
                        padding: '0.65rem 1.1rem',
                        fontSize: '0.85rem',
                        cursor: responding ? 'not-allowed' : 'pointer',
                      }}
                    >
                      {responding ? 'Responding...' : 'Accept Invite'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRespondInvitation('reject')}
                      disabled={responding}
                      style={{
                        padding: '0.65rem 1rem',
                        fontSize: '0.85rem',
                        fontWeight: '700',
                        background: '#FEF2F2',
                        border: '1px solid #FECACA',
                        color: '#DC2626',
                        borderRadius: 'var(--radius-md)',
                        cursor: responding ? 'not-allowed' : 'pointer',
                      }}
                    >
                      Decline Invite
                    </button>
                  </>
                ) : appStatusNorm === 'pending' ? (
                  <>
                    <span
                      style={{
                        padding: '0.65rem 1rem',
                        fontSize: '0.85rem',
                        fontWeight: '700',
                        background: '#FFFBEB',
                        border: '1px solid #FDE68A',
                        color: '#B45309',
                        borderRadius: 'var(--radius-md)',
                      }}
                    >
                      Already Applied (Pending)
                    </span>
                    <button
                      type="button"
                      onClick={handleWithdraw}
                      disabled={withdrawing}
                      style={{
                        padding: '0.65rem 1rem',
                        fontSize: '0.85rem',
                        fontWeight: '700',
                        background: '#FEF2F2',
                        border: '1px solid #FECACA',
                        color: '#DC2626',
                        borderRadius: 'var(--radius-md)',
                        cursor: withdrawing ? 'not-allowed' : 'pointer',
                      }}
                    >
                      {withdrawing ? 'Withdrawing...' : 'Withdraw Application'}
                    </button>
                  </>
                ) : !isClosed && (
                  <button
                    type="button"
                    onClick={() => onOpenApply && onOpenApply(project)}
                    className="btn-primary"
                    style={{
                      padding: '0.65rem 1.5rem',
                      fontSize: '0.85rem',
                    }}
                  >
                    Apply Now →
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  style={{
                    padding: '0.65rem 1.5rem',
                    background: '#ffffff',
                    border: '1px solid #cbd5e1',
                    color: '#475569',
                    borderRadius: 'var(--radius-md)',
                    fontWeight: '600',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                  }}
                >
                  Close View
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <ReportModal
        isOpen={reportOpen}
        onClose={() => setReportOpen(false)}
        targetType="student"
        targetId={project.creatorId}
        targetLabel={project.creator?.name || 'Project Creator'}
      />
    </div>
  );
}
