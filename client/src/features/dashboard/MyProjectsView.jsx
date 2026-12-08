import React, { useState, useEffect, useCallback } from 'react';
import { CardCornerBrackets, GeometricAccents } from './ArchitecturalGraphics.jsx';
import { IconCalendar, IconPlus } from '../../components/ui/Icons.jsx';
import { projectApi } from '../../api/projectApi.js';
import { applicationApi } from '../../api/applicationApi.js';
import { formatCommitment } from '../../constants/projectOptions.js';
import { usePagination, PaginationBar } from '../../components/ui/PaginationBar.jsx';

export function MyProjectsView({
  currentUser,
  onOpenCreateProject,
  onSelectProject,
  onOpenManageApplicants,
  onNavigateTab,
  onApplicationChanged = null,
  refreshTrigger = 0,
  projectService = projectApi,
  applicationService = applicationApi,
}) {
  const [tab, setTab] = useState('created'); // 'created' | 'joined'
  const [createdProjects, setCreatedProjects] = useState([]);
  const [joinedProjects, setJoinedProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [withdrawingId, setWithdrawingId] = useState(null);

  const createdPagination = usePagination(createdProjects, 10);
  const joinedPagination = usePagination(joinedProjects, 10);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [createdRes, appRes] = await Promise.allSettled([
        projectService.getMyCreatedProjects(),
        applicationService.getMyApplications(),
      ]);

      if (createdRes.status === 'fulfilled' && createdRes.value?.projects) {
        setCreatedProjects(createdRes.value.projects);
      }

      if (appRes.status === 'fulfilled' && appRes.value?.applications) {
        const accepted = appRes.value.applications
          .filter((a) => String(a.status || '').toLowerCase() === 'accepted' && a.project)
          .map((a) => ({
            ...a.project,
            applicationId: a.id,
            appliedRole: a.specialty || 'Member',
            joinedAt: a.updatedAt || a.createdAt,
          }));
        setJoinedProjects(accepted);
      }
    } catch {
      // fallback
    } finally {
      setLoading(false);
    }
  }, [projectService, applicationService]);

  useEffect(() => {
    loadData();
  }, [loadData, refreshTrigger, currentUser?.id]);

  const handleLeaveTeam = async (applicationId) => {
    if (!applicationId) return;
    if (!window.confirm('Leave this team? Your seat will reopen for other applicants.')) return;
    setWithdrawingId(applicationId);
    try {
      await applicationService.withdrawApplication(applicationId);
      await loadData();
      if (onApplicationChanged) onApplicationChanged();
    } finally {
      setWithdrawingId(null);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', width: '100%' }}>
      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span style={{ color: '#F59E0B', fontSize: '0.85rem' }}>◆</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', fontWeight: '700', letterSpacing: '0.08em', color: '#1F4FE0' }}>
              03 / MY PROJECTS & TEAMS
            </span>
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: '900', color: '#0F1B33', letterSpacing: '-0.02em', margin: 0 }}>
            My Projects & <span style={{ color: '#1F4FE0' }}>Teams</span>
          </h1>
          <p style={{ margin: '6px 0 0', fontSize: '0.88rem', color: '#5A6B87', fontWeight: '500' }}>
            Manage the projects you lead, review incoming applicants with explainable AI scores, and view teams you have joined.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button
            onClick={onOpenCreateProject}
            type="button"
            style={{
              position: 'relative',
              backgroundColor: '#1F4FE0',
              color: '#FFFFFF',
              border: 'none',
              padding: '0.7rem 1.6rem',
              fontFamily: 'var(--font-sans)',
              fontWeight: '700',
              fontSize: '0.92rem',
              clipPath: 'polygon(0 0, 100% 0, 100% calc(100% - 9px), calc(100% - 9px) 100%, 0 100%)',
              boxShadow: '3px 3px 0px #0F1B33',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'transform 0.15s ease, box-shadow 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translate(-1px, -1px)';
              e.currentTarget.style.boxShadow = '4px 4px 0px #0F1B33';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'none';
              e.currentTarget.style.boxShadow = '3px 3px 0px #0F1B33';
            }}
          >
            <IconPlus size={16} />
            Post a project
          </button>
          <GeometricAccents size={16} />
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1.5px solid #0F1B33', paddingBottom: '0.5rem' }}>
        <button
          type="button"
          onClick={() => setTab('created')}
          style={{
            padding: '0.5rem 1.25rem',
            border: 'none',
            backgroundColor: tab === 'created' ? '#0F1B33' : '#F1F5F9',
            color: tab === 'created' ? '#FFFFFF' : '#0F1B33',
            fontWeight: '800',
            fontSize: '0.85rem',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <span>Projects I Lead</span>
          <span
            style={{
              padding: '1px 6px',
              fontSize: '0.74rem',
              backgroundColor: tab === 'created' ? '#1F4FE0' : '#E2E8F0',
              color: '#FFFFFF',
              fontWeight: '800',
            }}
          >
            {createdProjects.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setTab('joined')}
          style={{
            padding: '0.5rem 1.25rem',
            border: 'none',
            backgroundColor: tab === 'joined' ? '#0F1B33' : '#F1F5F9',
            color: tab === 'joined' ? '#FFFFFF' : '#0F1B33',
            fontWeight: '800',
            fontSize: '0.85rem',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <span>Teams I've Joined</span>
          <span
            style={{
              padding: '1px 6px',
              fontSize: '0.74rem',
              backgroundColor: tab === 'joined' ? '#1F4FE0' : '#E2E8F0',
              color: '#FFFFFF',
              fontWeight: '800',
            }}
          >
            {joinedProjects.length}
          </span>
        </button>
      </div>

      {/* Tab 1: Projects I Lead */}
      {tab === 'created' && (
        <div>
          {loading ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: '#64748B' }}>Loading projects...</div>
          ) : createdProjects.length === 0 ? (
            <div
              style={{
                padding: '4rem 2rem',
                textAlign: 'center',
                backgroundColor: '#FFFFFF',
                border: '1.5px dashed #CBD5E1',
                color: '#64748B',
              }}
            >
              <h3 style={{ fontSize: '1.2rem', fontWeight: '900', color: '#0F1B33', marginBottom: '8px' }}>
                No projects posted yet
              </h3>
              <p style={{ fontSize: '0.88rem', margin: '0 auto 1.25rem', maxWidth: '440px', lineHeight: 1.5 }}>
                Post a semester project, capstone idea, or hackathon roster to begin recruiting students with explainable AI match scores!
              </p>
              <button
                onClick={onOpenCreateProject}
                type="button"
                style={{
                  padding: '0.65rem 1.4rem',
                  backgroundColor: '#1F4FE0',
                  color: '#FFFFFF',
                  border: 'none',
                  fontWeight: '800',
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                  boxShadow: '2px 2px 0px #0F1B33',
                }}
              >
                + Post your first project
              </button>
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                gap: '1.25rem',
              }}
            >
              {createdPagination.pagedItems.map((p) => {
                const totalRoles = (p.positions || []).reduce((acc, pos) => acc + (pos.headcount || 1), 0);
                const filledRoles = (p.positions || []).reduce((acc, pos) => acc + (pos.filledCount || 0), 0);
                const pSkills = Array.isArray(p.requiredSkills) ? p.requiredSkills : [];

                return (
                  <div
                    key={p.id}
                    style={{
                      background: '#FFFFFF',
                      border: '1.5px solid #0F1B33',
                      padding: '1.25rem',
                      boxShadow: '2px 2px 0px #0F1B33',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      position: 'relative',
                    }}
                  >
                    <CardCornerBrackets corners={['topLeft', 'bottomRight']} color="#1F4FE0" size={12} thickness={2.5} />

                    <div>
                      {/* Top Bar */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: '2px 8px',
                            border: '1px solid #0F1B33',
                            fontSize: '0.72rem',
                            fontWeight: '800',
                            backgroundColor: '#FFFFFF',
                            color: '#0F1B33',
                          }}
                        >
                          <span style={{ color: '#F59E0B' }}>◆</span> {p.category || 'General'}
                        </span>

                        <span
                          style={{
                            padding: '2px 8px',
                            backgroundColor: p.status === 'open' ? '#EFF6FF' : '#F1F5F9',
                            border: `1px solid ${p.status === 'open' ? '#1F4FE0' : '#CBD5E1'}`,
                            color: p.status === 'open' ? '#1F4FE0' : '#475569',
                            fontWeight: '800',
                            fontSize: '0.72rem',
                            textTransform: 'uppercase',
                          }}
                        >
                          {p.status || 'OPEN'}
                        </span>
                      </div>

                      {/* Title */}
                      <h3 style={{ fontSize: '1.05rem', fontWeight: '900', color: '#0F1B33', lineHeight: 1.3, margin: '0 0 0.5rem 0' }}>
                        {p.title}
                      </h3>

                      {/* Description */}
                      <p style={{ fontSize: '0.8rem', color: '#475569', margin: '0 0 0.85rem 0', lineHeight: 1.4 }}>
                        {p.description}
                      </p>

                      {/* Roles & Team Progress */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.85rem' }}>
                        <span style={{ fontSize: '0.76rem', fontWeight: '800', color: '#0F1B33' }}>
                          Team Roster ({filledRoles}/{totalRoles} filled)
                        </span>
                        <div style={{ display: 'flex', gap: '3px' }}>
                          {Array.from({ length: Math.min(8, totalRoles || 1) }).map((_, i) => (
                            <div
                              key={i}
                              style={{
                                width: '10px',
                                height: '10px',
                                backgroundColor: i < filledRoles ? '#1F4FE0' : '#FFFFFF',
                                border: '1.5px solid #1F4FE0',
                              }}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Required Skills */}
                      {pSkills.length > 0 && (
                        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginBottom: '0.85rem' }}>
                          {pSkills.map((s, idx) => (
                            <span
                              key={idx}
                              style={{
                                fontSize: '0.72rem',
                                padding: '2px 7px',
                                border: '1px solid #CBD5E1',
                                borderRadius: '2px',
                                backgroundColor: '#F8FAFC',
                                color: '#334155',
                                fontWeight: '700',
                              }}
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Metadata */}
                      <div style={{ fontSize: '0.74rem', color: '#475569', fontWeight: '700', display: 'flex', gap: '0.85rem', marginBottom: '1rem', alignItems: 'center' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <IconCalendar size={13} color="#64748B" /> {formatCommitment(p.commitmentLevel)}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div style={{ display: 'flex', gap: '0.6rem', borderTop: '1px solid #EEF2F6', paddingTop: '0.85rem', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={() => {
                          if (onOpenManageApplicants) onOpenManageApplicants(p);
                        }}
                        style={{
                          flex: 1,
                          padding: '0.55rem 0.9rem',
                          backgroundColor: '#1F4FE0',
                          color: '#FFFFFF',
                          border: 'none',
                          fontWeight: '800',
                          fontSize: '0.82rem',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                          boxShadow: '1.5px 1.5px 0px #0F1B33',
                        }}
                      >
                        Review Applicants
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (onSelectProject) onSelectProject(p);
                        }}
                        style={{
                          padding: '0.55rem 0.9rem',
                          backgroundColor: '#FFFFFF',
                          color: '#0F1B33',
                          border: '1.5px solid #0F1B33',
                          fontWeight: '800',
                          fontSize: '0.82rem',
                          cursor: 'pointer',
                        }}
                      >
                        Details
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          {!loading && (
            <div style={{ marginTop: '1rem' }}>
              <PaginationBar
                page={createdPagination.page}
                pageSize={createdPagination.pageSize}
                totalPages={createdPagination.totalPages}
                totalItems={createdPagination.totalItems}
                onPageChange={createdPagination.setPage}
                onPageSizeChange={createdPagination.setPageSize}
              />
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Teams I've Joined */}
      {tab === 'joined' && (
        <div>
          {loading ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: '#64748B' }}>Loading teams...</div>
          ) : joinedProjects.length === 0 ? (
            <div
              style={{
                padding: '4rem 2rem',
                textAlign: 'center',
                backgroundColor: '#FFFFFF',
                border: '1.5px dashed #CBD5E1',
                color: '#64748B',
              }}
            >
              <h3 style={{ fontSize: '1.2rem', fontWeight: '900', color: '#0F1B33', marginBottom: '8px' }}>
                You haven't joined any teams yet
              </h3>
              <p style={{ fontSize: '0.88rem', margin: '0 auto 1.25rem', maxWidth: '440px', lineHeight: 1.5 }}>
                Browse projects in Explore to discover open seats where your skills match, and submit an application!
              </p>
              <button
                onClick={() => {
                  if (onNavigateTab) onNavigateTab('explore');
                }}
                type="button"
                style={{
                  padding: '0.65rem 1.4rem',
                  backgroundColor: '#1F4FE0',
                  color: '#FFFFFF',
                  border: 'none',
                  fontWeight: '800',
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                  boxShadow: '2px 2px 0px #0F1B33',
                }}
              >
                Browse Explore →
              </button>
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                gap: '1.25rem',
              }}
            >
              {joinedPagination.pagedItems.map((p) => (
                <div
                  key={p.id}
                  style={{
                    background: '#FFFFFF',
                    border: '1.5px solid #0F1B33',
                    padding: '1.25rem',
                    boxShadow: '2px 2px 0px #0F1B33',
                    position: 'relative',
                  }}
                >
                  <CardCornerBrackets corners={['topLeft', 'bottomRight']} color="#1F4FE0" size={12} thickness={2.5} />

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                    <span
                      style={{
                        padding: '2px 8px',
                        border: '1px solid #0F1B33',
                        fontSize: '0.72rem',
                        fontWeight: '800',
                        backgroundColor: '#FFFFFF',
                        color: '#0F1B33',
                      }}
                    >
                      {p.category || 'General'}
                    </span>
                    <span
                      style={{
                        padding: '2px 8px',
                        backgroundColor: '#ECFDF5',
                        border: '1px solid #10B981',
                        color: '#065F46',
                        fontWeight: '800',
                        fontSize: '0.72rem',
                      }}
                    >
                      ACCEPTED MEMBER
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.05rem', fontWeight: '900', color: '#0F1B33', margin: '0 0 0.5rem 0' }}>
                    {p.title}
                  </h3>

                  <p style={{ fontSize: '0.8rem', color: '#475569', margin: '0 0 0.85rem 0', lineHeight: 1.4 }}>
                    {p.description}
                  </p>

                  <div style={{ padding: '0.5rem 0.75rem', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', marginBottom: '1rem', fontSize: '0.78rem' }}>
                    <span style={{ fontWeight: '800', color: '#0F1B33' }}>Your Role: </span>
                    <span style={{ color: '#1F4FE0', fontWeight: '800' }}>{p.appliedRole}</span>
                  </div>

                  <div style={{ display: 'flex', gap: '0.6rem' }}>
                    <button
                      type="button"
                      onClick={() => {
                        if (onSelectProject) onSelectProject(p);
                      }}
                      style={{
                        flex: 1,
                        padding: '0.55rem',
                        backgroundColor: '#FFFFFF',
                        color: '#0F1B33',
                        border: '1.5px solid #0F1B33',
                        fontWeight: '800',
                        fontSize: '0.82rem',
                        cursor: 'pointer',
                      }}
                    >
                      View Project Details
                    </button>
                    {p.applicationId && (
                      <button
                        type="button"
                        disabled={withdrawingId === p.applicationId}
                        onClick={() => handleLeaveTeam(p.applicationId)}
                        style={{
                          padding: '0.55rem 0.9rem',
                          backgroundColor: '#FEF2F2',
                          color: '#DC2626',
                          border: '1.5px solid #FECACA',
                          fontWeight: '800',
                          fontSize: '0.82rem',
                          cursor: withdrawingId === p.applicationId ? 'not-allowed' : 'pointer',
                        }}
                      >
                        {withdrawingId === p.applicationId ? 'Leaving...' : 'Leave Team'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
          {!loading && (
            <div style={{ marginTop: '1rem' }}>
              <PaginationBar
                page={joinedPagination.page}
                pageSize={joinedPagination.pageSize}
                totalPages={joinedPagination.totalPages}
                totalItems={joinedPagination.totalItems}
                onPageChange={joinedPagination.setPage}
                onPageSizeChange={joinedPagination.setPageSize}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

