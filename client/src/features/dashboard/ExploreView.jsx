import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { CircularGauge, GeometricAccents, CardCornerBrackets } from './ArchitecturalGraphics.jsx';
import { IconSearch } from '../../components/ui/Icons.jsx';
import { VerificationBadge } from '../../components/ui/VerificationBadge.jsx';
import { usePagination, PaginationBar } from '../../components/ui/PaginationBar.jsx';
import { SPECIALTIES, COMMITMENT_LEVELS, formatCommitment } from '../../constants/projectOptions.js';

export const MIN_AI_MATCH_SCORE = 25;

export function summarizeProjectSeats(project) {
  const positions = Array.isArray(project?.positions) ? project.positions : [];
  if (positions.length > 0) {
    const total = positions.reduce((acc, pos) => acc + (pos.headcount ?? 1), 0);
    const filled = positions.reduce((acc, pos) => acc + (pos.filledCount ?? 0), 0);
    return {
      total,
      filled,
      open: Math.max(0, total - filled),
    };
  }
  const total = project?.rolesTotal ?? 1;
  const filled = project?.rolesFilled ?? 0;
  const open = project?.openSpots ?? Math.max(0, total - filled);
  return { total, filled, open };
}
import { projectApi } from '../../api/projectApi.js';
import { matchingApi } from '../../api/matchingApi.js';

export function ExploreView({
  currentUser,
  onOpenCreateProject,
  onSelectProject,
  onOpenApply,
  targetTabMode = null,
  targetTabKey = null,
  refreshTrigger = 0,
  projectService = projectApi,
  matchingService = matchingApi,
}) {
  const [tabMode, setTabMode] = useState(targetTabMode === 'ai_matches' ? 'ai_matches' : 'all'); // 'all' | 'ai_matches'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('Any');
  const [selectedWorkload, setSelectedWorkload] = useState('Any');
  const [selectedCategory, setSelectedCategory] = useState('Any');
  const [projects, setProjects] = useState([]);
  const [matchedProjects, setMatchedProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    try {
      const [browseRes, matchRes] = await Promise.allSettled([
        projectService.browseProjects({ limit: 100 }),
        matchingService.getMatchedProjects(20),
      ]);

      if (browseRes.status === 'fulfilled' && browseRes.value?.projects) {
        setProjects(browseRes.value.projects);
      }

      if (matchRes.status === 'fulfilled' && matchRes.value?.matches) {
        setMatchedProjects(matchRes.value.matches);
      } else if (matchRes.status === 'rejected') {
        console.error('[ExploreView] matchingApi failed:', matchRes.reason);
      }
    } catch (err) {
      console.error('[ExploreView] loadProjects error:', err);
    } finally {
      setLoading(false);
    }
  }, [projectService, matchingService]);

  useEffect(() => {
    if (targetTabKey && (targetTabMode === 'all' || targetTabMode === 'ai_matches')) {
      setTabMode(targetTabMode);
    }
  }, [targetTabKey, targetTabMode]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects, refreshTrigger, currentUser?.id]);

  // Lookup map: Project ID -> { totalScore, reasons }
  const matchMap = useMemo(() => {
    const map = new Map();
    for (const m of matchedProjects) {
      const pId = m.project?.id || m.id;
      if (pId) {
        map.set(pId, {
          totalScore: m.match?.totalScore ?? m.match?.score ?? 0,
          reasons: m.match?.reasons ?? [],
        });
      }
    }
    return map;
  }, [matchedProjects]);

  const filteredProjects = useMemo(() => {
    const source = tabMode === 'ai_matches'
      ? matchedProjects.map((m) => {
          const score = m.match?.totalScore ?? m.match?.score ?? 0;
          return {
            ...m.project,
            score,
            reasons: m.match?.reasons ?? [],
          };
        })
      : projects.map((p) => {
          const matchInfo = matchMap.get(p.id);
          return {
            ...p,
            score: matchInfo ? matchInfo.totalScore : 0,
            reasons: matchInfo ? matchInfo.reasons : [],
          };
        });

    return source.filter((p) => {
      if (currentUser?.id && (p.creatorId === currentUser.id || p.creator?.id === currentUser.id)) return false;
      if (tabMode === 'ai_matches' && (p.score ?? 0) < MIN_AI_MATCH_SCORE) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = (p.title || '').toLowerCase().includes(q);
        const matchesDesc = (p.description || '').toLowerCase().includes(q);
        const pSkills = Array.isArray(p.requiredSkills) ? p.requiredSkills : Array.isArray(p.skills) ? p.skills : [];
        const matchesSkills = pSkills.some((s) => typeof s === 'string' && s.toLowerCase().includes(q));
        if (!matchesTitle && !matchesDesc && !matchesSkills) return false;
      }
      if (selectedSpecialty !== 'Any') {
        const pPositions = p.positions || [];
        const hasSpecialty = pPositions.some((pos) => pos.specialty === selectedSpecialty);
        if (!hasSpecialty && p.specialty !== selectedSpecialty) return false;
      }
      if (selectedWorkload !== 'Any') {
        const pWorkload = (p.commitmentLevel || p.workload || '').toUpperCase();
        if (pWorkload !== selectedWorkload) return false;
      }
      if (selectedCategory !== 'Any' && p.category !== selectedCategory) return false;
      return true;
    });
  }, [tabMode, projects, matchedProjects, matchMap, searchQuery, selectedSpecialty, selectedWorkload, selectedCategory, currentUser?.id]);

  const {
    page,
    pageSize,
    totalPages,
    totalItems,
    pagedItems: pagedProjects,
    setPage,
    setPageSize,
  } = usePagination(
    filteredProjects,
    10,
    `${tabMode}|${searchQuery}|${selectedSpecialty}|${selectedWorkload}|${selectedCategory}`,
  );

  const topMatch = matchedProjects.length > 0 ? matchedProjects[0] : null;
  const topMatchScore = topMatch?.match?.totalScore ?? topMatch?.match?.score ?? 0;
  const isOwnTopMatch = Boolean(
    currentUser?.id && (topMatch?.project?.creatorId === currentUser.id || topMatch?.project?.creator?.id === currentUser.id)
  );
  const bestMatch = topMatch && !isOwnTopMatch && topMatchScore >= MIN_AI_MATCH_SCORE ? topMatch : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', width: '100%' }}>
      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span style={{ color: '#F59E0B', fontSize: '0.85rem' }}>◆</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', fontWeight: '700', letterSpacing: '0.08em', color: '#1F4FE0' }}>
              02 / EXPLORE PROJECTS
            </span>
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: '900', color: '#0F1B33', letterSpacing: '-0.02em', margin: 0 }}>
            Find your <span style={{ color: '#1F4FE0' }}>seat</span>
          </h1>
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
            Post a project
          </button>

          <GeometricAccents size={16} />
        </div>
      </div>

      {/* Dynamic Best Match Hero Banner — only shown when real recommendation meets MIN_AI_MATCH_SCORE */}
      {bestMatch && (
        <div
          onClick={() => {
            if (!bestMatch.project) return;
            if (onSelectProject) {
              onSelectProject(bestMatch.project);
            } else if (onOpenApply) {
              onOpenApply(bestMatch.project);
            }
          }}
          style={{
            background: '#FFFFFF',
            border: '1.5px solid #0F1B33',
            padding: '1.5rem 1.75rem',
            boxShadow: '2px 2px 0px #0F1B33',
            position: 'relative',
            overflow: 'hidden',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '2rem',
            flexWrap: 'wrap',
            cursor: onSelectProject || onOpenApply ? 'pointer' : 'default',
          }}
        >
          <CardCornerBrackets corners={['topLeft', 'bottomLeft']} color="#F59E0B" size={14} thickness={2.5} />
          <CardCornerBrackets corners={['topRight']} color="#F59E0B" size={14} thickness={2.5} />

          {/* Left details */}
          <div style={{ flex: 1, minWidth: '280px', zIndex: 2 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.75rem' }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '3px 9px',
                  backgroundColor: '#FFFBEB',
                  border: '1px solid #F59E0B',
                  color: '#B45309',
                  fontSize: '0.72rem',
                  fontWeight: '800',
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                }}
              >
                <span style={{ color: '#F59E0B' }}>◆</span> BEST MATCH FOR YOU
              </span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: '#475569', fontWeight: '700' }}>
                {bestMatch.project?.id ? String(bestMatch.project.id).slice(-6).toUpperCase() : 'MATCH'}
              </span>
            </div>

            <h2 style={{ fontSize: '1.45rem', fontWeight: '900', color: '#0F1B33', margin: '0 0 0.55rem 0', letterSpacing: '-0.01em' }}>
              {bestMatch.project?.title || 'Matched Project'}
            </h2>

            {bestMatch.project?.creator && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem', fontSize: '0.8rem', color: '#475569', fontWeight: '700' }}>
                <span>Posted by {bestMatch.project.creator.name}</span>
                <VerificationBadge
                  isCampusVerified={bestMatch.project.creator.isCampusVerified}
                  isEmailVerified={bestMatch.project.creator.isEmailVerified}
                  compact
                />
              </div>
            )}

            {/* Reason chips (all contributing reasons so points sum to totalScore) */}
            {Array.isArray(bestMatch.match?.reasons) && bestMatch.match.reasons.length > 0 && (
              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                {bestMatch.match.reasons.map((r, idx) => (
                  <span
                    key={idx}
                    style={{
                      fontSize: '0.76rem',
                      fontWeight: '700',
                      padding: '4px 10px',
                      backgroundColor: '#EFF6FF',
                      border: '1px solid #BFDBFE',
                      color: '#1E40AF',
                      borderRadius: '999px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                    }}
                  >
                    {typeof r !== 'string' && typeof r.points === 'number' && (
                      <span style={{ color: '#1F4FE0', fontWeight: '900' }}>+{r.points}</span>
                    )}
                    <span>{typeof r === 'string' ? r : (r.text || r.reason)}</span>
                  </span>
                ))}
              </div>
            )}

            {/* Meta line */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', fontSize: '0.82rem', fontWeight: '700', color: '#475569' }}>
              <span>Category: {bestMatch.project?.category || 'General'}</span>
              <span>Weekly Commitment: {bestMatch.project?.commitmentLevel ? formatCommitment(bestMatch.project.commitmentLevel) : 'Flexible'}</span>
            </div>
          </div>

          {/* Right Gauge */}
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2, padding: '0.5rem 1.5rem' }}>
            <CircularGauge percentage={bestMatch.match?.totalScore ?? bestMatch.match?.score ?? 85} size={100} strokeWidth={10} color="#1F4FE0" />
          </div>
        </div>
      )}

      {/* Filter and Search Bar — All items in a single line */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.65rem',
          width: '100%',
          flexWrap: 'nowrap',
          overflowX: 'auto',
          boxSizing: 'border-box',
        }}
      >
        {/* All projects / AI matches toggle */}
        <div
          style={{
            display: 'inline-flex',
            border: '1.5px solid #0F1B33',
            padding: '2px',
            backgroundColor: '#FFFFFF',
            flexShrink: 0,
            height: '38px',
            boxSizing: 'border-box',
          }}
        >
          <button
            type="button"
            onClick={() => setTabMode('all')}
            style={{
              padding: '0 16px',
              border: 'none',
              backgroundColor: tabMode === 'all' ? '#0F1B33' : '#FFFFFF',
              color: tabMode === 'all' ? '#FFFFFF' : '#0F1B33',
              fontWeight: '800',
              fontSize: '0.82rem',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              display: 'inline-flex',
              alignItems: 'center',
            }}
          >
            All projects
          </button>
          <button
            type="button"
            onClick={() => setTabMode('ai_matches')}
            style={{
              padding: '0 16px',
              border: 'none',
              backgroundColor: tabMode === 'ai_matches' ? '#0F1B33' : '#FFFFFF',
              color: tabMode === 'ai_matches' ? '#FFFFFF' : '#0F1B33',
              fontWeight: '800',
              fontSize: '0.82rem',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              display: 'inline-flex',
              alignItems: 'center',
            }}
          >
            Smart matches
          </button>
        </div>

        {/* Search input */}
        <div
          style={{
            flex: '1 1 180px',
            minWidth: '150px',
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            height: '38px',
          }}
        >
          <span style={{ position: 'absolute', left: '12px', color: '#5A6B87', pointerEvents: 'none', display: 'flex', alignItems: 'center' }}>
            <IconSearch size={16} />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects..."
            style={{
              width: '100%',
              height: '38px',
              padding: '0 0.85rem 0 2.25rem',
              border: '1.5px solid #0F1B33',
              borderRadius: '0px',
              fontFamily: 'var(--font-sans)',
              fontSize: '0.86rem',
              outline: 'none',
              backgroundColor: '#FFFFFF',
              boxSizing: 'border-box',
              color: '#0F1B33',
            }}
          />
        </div>

        {/* Dropdowns — compact auto width so all stay on the same line */}
        <select
          value={selectedSpecialty}
          onChange={(e) => setSelectedSpecialty(e.target.value)}
          style={{
            width: 'auto',
            minWidth: '135px',
            flexShrink: 0,
            height: '38px',
            padding: '0 1.25rem 0 0.85rem',
            border: '1.5px solid #0F1B33',
            borderRadius: '0px',
            backgroundColor: '#FFFFFF',
            fontSize: '0.84rem',
            fontWeight: '700',
            color: '#0F1B33',
            cursor: 'pointer',
            outline: 'none',
            boxSizing: 'border-box',
          }}
        >
          <option value="Any">Any specialty</option>
          {SPECIALTIES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select
          value={selectedWorkload}
          onChange={(e) => setSelectedWorkload(e.target.value)}
          style={{
            width: 'auto',
            minWidth: '135px',
            flexShrink: 0,
            height: '38px',
            padding: '0 1.25rem 0 0.85rem',
            border: '1.5px solid #0F1B33',
            borderRadius: '0px',
            backgroundColor: '#FFFFFF',
            fontSize: '0.84rem',
            fontWeight: '700',
            color: '#0F1B33',
            cursor: 'pointer',
            outline: 'none',
            boxSizing: 'border-box',
          }}
        >
          <option value="Any">Any time</option>
          {COMMITMENT_LEVELS.map((c) => (
            <option key={c.filterValue} value={c.filterValue}>{c.filterLabel}</option>
          ))}
        </select>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          style={{
            width: 'auto',
            minWidth: '135px',
            flexShrink: 0,
            height: '38px',
            padding: '0 1.25rem 0 0.85rem',
            border: '1.5px solid #0F1B33',
            borderRadius: '0px',
            backgroundColor: '#FFFFFF',
            fontSize: '0.84rem',
            fontWeight: '700',
            color: '#0F1B33',
            cursor: 'pointer',
            outline: 'none',
            boxSizing: 'border-box',
          }}
        >
          <option value="Any">Any category</option>
          <option value="Startup">Startup</option>
          <option value="Open Source">Open Source</option>
          <option value="Class Project">Class Project</option>
          <option value="Research">Research</option>
          <option value="Hackathon">Hackathon</option>
        </select>
      </div>

      {/* 5 Project Cards Horizontal/Grid with Subgrid track alignment across each row */}
      <div
        data-testid="explore-projects-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          columnGap: '1rem',
          rowGap: '0.7rem',
        }}
      >
        {loading ? (
          <div style={{ gridColumn: '1 / -1', padding: '4rem 2rem', textAlign: 'center', color: '#64748B', fontWeight: '700' }}>
            Computing smart match recommendations...
          </div>
        ) : filteredProjects.length === 0 ? (
          <div
            style={{
              gridColumn: '1 / -1',
              padding: '4rem 2rem',
              textAlign: 'center',
              backgroundColor: '#FFFFFF',
              border: '1.5px dashed #CBD5E1',
              color: '#64748B',
            }}
          >
          <h3 style={{ fontSize: '1.2rem', fontWeight: '900', color: '#0F1B33', marginBottom: '8px' }}>
            {tabMode === 'ai_matches' ? 'No strong smart matches yet' : 'No projects found'}
          </h3>
          <p style={{ fontSize: '0.88rem', margin: '0 auto 1.25rem', maxWidth: '420px', lineHeight: 1.5 }}>
            {tabMode === 'ai_matches'
              ? `No open projects currently score ${MIN_AI_MATCH_SCORE}+ points against your profile. Browse All projects or add more skills in your profile.`
              : 'Be the first to post a semester project, hackathon team, or research idea on campus!'}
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
            Post a project
          </button>
        </div>
      ) : (() => {
        const showCreatorRow = pagedProjects.some((p) => Boolean(p.creator));
        const showReasonsRow = tabMode === 'ai_matches' && pagedProjects.some((p) => Array.isArray(p.reasons) && p.reasons.length > 0);
        const cardTrackCount = 6 + (showCreatorRow ? 1 : 0) + (showReasonsRow ? 1 : 0);

        return pagedProjects.map((p) => (
          <div
            key={p.id}
            data-testid={`project-card-${p.id}`}
            onClick={() => {
              if (onSelectProject) {
                onSelectProject(p);
              } else if (onOpenApply) {
                onOpenApply(p);
              }
            }}
            style={{
              background: '#FFFFFF',
              border: '1.5px solid #0F1B33',
              padding: '1.25rem 1.15rem',
              marginBottom: '0.45rem',
              boxShadow: '2px 2px 0px #0F1B33',
              position: 'relative',
              cursor: 'pointer',
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1fr)',
              gridRow: `span ${cardTrackCount}`,
              gridTemplateRows: 'subgrid',
              rowGap: '0.7rem',
              columnGap: 0,
              minWidth: 0,
              transition: 'transform 0.15s ease, box-shadow 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translate(-2px, -2px)';
              e.currentTarget.style.boxShadow = '4px 4px 0px #0F1B33';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'none';
              e.currentTarget.style.boxShadow = '2px 2px 0px #0F1B33';
            }}
          >
            {/* Top-left & Bottom-right Blue Corner Brackets (absolute, zero grid tracks) */}
            <CardCornerBrackets corners={['topLeft']} color="#1F4FE0" size={12} thickness={2.5} />
            <CardCornerBrackets corners={['bottomRight']} color="#1F4FE0" size={12} thickness={2.5} />

            {/* Row 1: Badge & Code */}
            <div data-card-row="badge" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', alignSelf: 'start', gap: '0.4rem', flexWrap: 'wrap' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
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
                  <span style={{ color: '#F59E0B' }}>◆</span> {p.badge || p.category || 'General'}
                </span>
                {p.allowedDomain && (
                  <span
                    style={{
                      padding: '2px 7px',
                      border: '1px solid #BFDBFE',
                      backgroundColor: '#EFF6FF',
                      color: '#1E40AF',
                      fontSize: '0.68rem',
                      fontWeight: '800',
                    }}
                  >
                    @{p.allowedDomain} only
                  </span>
                )}
              </div>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: '#475569', fontWeight: '700' }}>
                {p.id ? String(p.id).slice(-6).toUpperCase() : 'PROJECT'}
              </span>
            </div>

            {/* Row 2: Title */}
            <h3 data-card-row="title" style={{ fontSize: '1rem', fontWeight: '900', color: '#0F1B33', lineHeight: 1.3, margin: 0, alignSelf: 'start' }}>
              {p.title}
            </h3>

            {/* Row 3: Creator & Campus Verification */}
            {showCreatorRow && (
              <div data-card-row="creator" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap', fontSize: '0.75rem', color: '#475569', fontWeight: '700', alignSelf: 'start' }}>
                {p.creator ? (
                  <>
                    <span>By {p.creator.name}</span>
                    <VerificationBadge
                      isCampusVerified={p.creator.isCampusVerified}
                      isEmailVerified={p.creator.isEmailVerified}
                      compact
                    />
                  </>
                ) : null}
              </div>
            )}

            {/* Row 4: Description */}
            <p data-card-row="description" style={{ fontSize: '0.78rem', color: '#475569', margin: 0, lineHeight: 1.4, alignSelf: 'start' }}>
              {p.description}
            </p>

            {/* Row 5: Positions indicator */}
            {(() => {
              const { total: totalPositions, filled: filledPositions } = summarizeProjectSeats(p);
              return (
                <div data-card-row="positions" style={{ display: 'flex', alignItems: 'center', gap: '8px', alignSelf: 'start' }}>
                  <span style={{ fontSize: '0.76rem', fontWeight: '800', color: '#0F1B33' }}>
                    Positions ({filledPositions}/{totalPositions})
                  </span>
                  <div style={{ display: 'flex', gap: '3px' }}>
                    {Array.from({ length: Math.min(8, totalPositions) }).map((_, i) => (
                      <div
                        key={i}
                        style={{
                          width: '10px',
                          height: '10px',
                          backgroundColor: i < filledPositions ? '#1F4FE0' : '#FFFFFF',
                          border: '1.5px solid #1F4FE0',
                        }}
                      />
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* Row 6: Skill pills */}
            {(() => {
              const pSkills = Array.isArray(p.requiredSkills) ? p.requiredSkills : Array.isArray(p.skills) ? p.skills : [];
              return (
                <div data-card-row="skills" style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', alignItems: 'flex-start', alignSelf: 'start' }}>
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
              );
            })()}

            {/* Row 7: AI Matching Reason Badges — shown in AI matches tab only, with all contributing points */}
            {showReasonsRow && (
              <div data-card-row="reasons" style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', alignItems: 'flex-start', alignSelf: 'start' }}>
                {p.reasons && p.reasons.length > 0 && p.reasons.map((r, idx) => (
                  <span
                    key={idx}
                    style={{
                      fontSize: '0.7rem',
                      fontWeight: '700',
                      padding: '2px 7px',
                      backgroundColor: '#EFF6FF',
                      border: '1px solid #BFDBFE',
                      color: '#1E40AF',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <span style={{ color: '#1F4FE0', fontWeight: '900' }}>+{r.points}</span>
                    <span>{r.text || r.reason}</span>
                  </span>
                ))}
              </div>
            )}

            {/* Footer */}
            <div
              data-card-row="footer"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                alignSelf: 'end',
                paddingTop: '0.7rem',
                borderTop: '1px solid #EEF2F6',
              }}
            >
              <span style={{ fontSize: '0.72rem', fontWeight: '800', letterSpacing: '0.04em', color: '#475569' }}>
                {p.workload || formatCommitment(p.commitmentLevel, 'short')} • {summarizeProjectSeats(p).open} OPEN
              </span>
              {p.score > 0 ? (
                <div
                  title={`Smart Match: ${p.score}/100`}
                  style={{
                    minWidth: '34px',
                    height: '28px',
                    padding: '0 6px',
                    backgroundColor: p.score >= 70 ? '#1F4FE0' : p.score >= 40 ? '#2563EB' : '#475569',
                    color: '#FFFFFF',
                    fontWeight: '900',
                    fontSize: '0.86rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    clipPath: 'polygon(0 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%)',
                  }}
                >
                  {p.score}
                </div>
              ) : (
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: '800',
                    color: '#1F4FE0',
                    letterSpacing: '0.04em',
                    textTransform: 'uppercase',
                  }}
                >
                  VIEW →
                </span>
              )}
            </div>
          </div>
        ));
      })()}
      </div>

      {!loading && (
        <PaginationBar
          page={page}
          pageSize={pageSize}
          totalPages={totalPages}
          totalItems={totalItems}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      )}
    </div>
  );
}
