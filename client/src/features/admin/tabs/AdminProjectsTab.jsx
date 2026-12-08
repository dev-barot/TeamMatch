import React from 'react';
import { IconSearch } from '../../../components/ui/Icons.jsx';
import { getEntitySkills } from './adminMetrics.js';
import { useAdminPagination, AdminPagination } from './AdminPagination.jsx';

export function AdminProjectsTab({
  projects,
  search,
  onSearchChange,
  categoryFilter,
  onCategoryFilterChange,
  statusFilter,
  onStatusFilterChange,
  onRefresh,
  onInspectProject,
  onRequestForceClose,
}) {
  const { page, pageSize, totalPages, totalItems, pagedItems, setPage, setPageSize } = useAdminPagination(
    projects,
    10,
    `${search}|${categoryFilter}|${statusFilter}`,
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: '900', color: '#0F1B33', margin: '0 0 4px 0' }}>
            Projects Governance
          </h2>
          <p style={{ margin: 0, color: '#64748B', fontSize: '0.88rem' }}>
            Inspect student initiatives across campus and exercise administrative content control.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button
            onClick={onRefresh}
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
            ↻ Refresh
          </button>
        </div>
      </div>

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
        <div style={{ flex: '1 1 200px', minWidth: '160px', position: 'relative', display: 'flex', alignItems: 'center', height: '38px' }}>
          <span style={{ position: 'absolute', left: '12px', color: '#5A6B87', pointerEvents: 'none' }}>
            <IconSearch size={16} />
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search projects, creator, or skills..."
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

        <select
          value={categoryFilter}
          onChange={(e) => onCategoryFilterChange(e.target.value)}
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
          <option value="All">All Categories</option>
          <option value="Startup">Startup</option>
          <option value="Open Source">Open Source</option>
          <option value="Class Project">Class Project</option>
          <option value="Research">Research</option>
          <option value="Hackathon">Hackathon</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => onStatusFilterChange(e.target.value)}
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
          <option value="All">All Statuses</option>
          <option value="Open">Open</option>
          <option value="Filled">Filled</option>
          <option value="Closed">Closed</option>
        </select>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        {projects.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', background: '#FFFFFF', border: '1.5px dashed #CBD5E1', color: '#64748B' }}>
            No projects found matching the criteria.
          </div>
        ) : (
          pagedItems.map((p) => {
            const isOpen = p.status === 'open';
            const canForceClose = p.status === 'open' || p.status === 'filled';
            const pSkills = getEntitySkills(p);
            return (
              <div
                key={p.id}
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1.5px solid #0F1B33',
                  padding: '1.25rem 1.5rem',
                  boxShadow: '2px 2px 0px #0F1B33',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '1.5rem',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ flex: 1, minWidth: '300px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <span
                      style={{
                        padding: '2px 8px',
                        backgroundColor: isOpen ? '#ECFDF5' : '#F1F5F9',
                        color: isOpen ? '#059669' : '#64748B',
                        border: `1px solid ${isOpen ? '#A7F3D0' : '#CBD5E1'}`,
                        fontSize: '0.72rem',
                        fontWeight: '800',
                        textTransform: 'uppercase',
                      }}
                    >
                      {p.status}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: '#475569', fontWeight: '700', fontFamily: 'var(--font-mono)' }}>
                      #{String(p.id || '').slice(-8)}
                    </span>
                    <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#1F4FE0', backgroundColor: '#EFF6FF', padding: '1px 8px' }}>
                      {p.category}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.15rem', fontWeight: '900', color: '#0F1B33', margin: '0 0 6px 0' }}>
                    {p.title}
                  </h3>

                  <p style={{ margin: '0 0 8px 0', color: '#475569', fontSize: '0.86rem', lineHeight: 1.45 }}>
                    {p.description ? p.description.slice(0, 140) + '...' : 'No description provided.'}
                  </p>

                  {pSkills.length > 0 && (
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {pSkills.map((s) => (
                        <span
                          key={s}
                          style={{
                            fontSize: '0.72rem',
                            fontWeight: '700',
                            backgroundColor: '#F8FAFC',
                            border: '1px solid #CBD5E1',
                            padding: '2px 8px',
                            color: '#334155',
                          }}
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <button
                    onClick={() => onInspectProject(p)}
                    type="button"
                    style={{
                      padding: '0.5rem 1rem',
                      backgroundColor: '#FFFFFF',
                      color: '#0F1B33',
                      border: '1.5px solid #0F1B33',
                      fontWeight: '800',
                      fontSize: '0.82rem',
                      cursor: 'pointer',
                    }}
                  >
                    Inspect Details
                  </button>

                  {canForceClose && (
                    <button
                      onClick={() => onRequestForceClose(p)}
                      type="button"
                      style={{
                        padding: '0.5rem 1rem',
                        backgroundColor: '#FEF2F2',
                        color: '#DC2626',
                        border: '1.5px solid #FECACA',
                        fontWeight: '800',
                        fontSize: '0.82rem',
                        cursor: 'pointer',
                      }}
                    >
                      Force Close Project
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <AdminPagination
        page={page}
        pageSize={pageSize}
        totalPages={totalPages}
        totalItems={totalItems}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
      />
    </div>
  );
}
