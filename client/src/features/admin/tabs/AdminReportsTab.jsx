import React from 'react';
import { IconCheck } from '../../../components/ui/Icons.jsx';
import { useAdminPagination, AdminPagination } from './AdminPagination.jsx';

export function AdminReportsTab({ reports, reportFilter, onReportFilterChange, onReviewReport, actionLoadingId = null }) {
  const { page, pageSize, totalPages, totalItems, pagedItems, setPage, setPageSize } = useAdminPagination(
    reports,
    10,
    reportFilter,
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: '900', color: '#0F1B33', margin: '0 0 4px 0' }}>
            Safety & Moderation Queue
          </h2>
          <p style={{ margin: 0, color: '#64748B', fontSize: '0.88rem' }}>
            Review user complaints, reported discussions, and campus policy violations.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {['all', 'pending', 'reviewed'].map((f) => (
            <button
              key={f}
              onClick={() => onReportFilterChange(f)}
              type="button"
              style={{
                padding: '0.45rem 1rem',
                backgroundColor: reportFilter === f ? '#0F1B33' : '#FFFFFF',
                color: reportFilter === f ? '#FFFFFF' : '#0F1B33',
                border: '1.5px solid #0F1B33',
                fontWeight: '800',
                fontSize: '0.82rem',
                cursor: 'pointer',
              }}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {reports.length === 0 ? (
        <div style={{ padding: '3.5rem', textAlign: 'center', backgroundColor: '#FFFFFF', border: '1.5px solid #0F1B33', boxShadow: '2px 2px 0px #0F1B33' }}>
          <IconCheck size={40} color="#059669" />
          <h3 style={{ margin: '0.75rem 0 4px 0', fontSize: '1.15rem', fontWeight: '900', color: '#0F1B33' }}>
            Moderation Queue Clean
          </h3>
          <p style={{ margin: 0, color: '#64748B', fontSize: '0.88rem' }}>
            No reports pending review at this time. All student communications meet community guidelines.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {pagedItems.map((r) => {
            const isPending = r.status === 'pending';
            return (
              <div
                key={r.id}
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1.5px solid #0F1B33',
                  padding: '1.25rem 1.5rem',
                  borderLeft: `4px solid ${isPending ? '#EA580C' : '#059669'}`,
                  boxShadow: '2px 2px 0px #0F1B33',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                      <span
                        style={{
                          padding: '2px 8px',
                          fontSize: '0.72rem',
                          fontWeight: '800',
                          backgroundColor: isPending ? '#FFEDD5' : '#ECFDF5',
                          color: isPending ? '#EA580C' : '#059669',
                          border: `1px solid ${isPending ? '#FED7AA' : '#A7F3D0'}`,
                        }}
                      >
                        {String(r.status || 'pending').toUpperCase()}
                      </span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: '#475569', fontWeight: '700' }}>
                        #{String(r.id || '').slice(-8)}
                      </span>
                      <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#1F4FE0', backgroundColor: '#EFF6FF', padding: '1px 8px' }}>
                        Target: {r.targetType}
                      </span>
                    </div>

                    <p style={{ fontSize: '0.94rem', fontWeight: '800', color: '#0F1B33', margin: '0 0 6px 0' }}>
                      Reason: {r.reason}
                    </p>

                    <p style={{ margin: 0, color: '#64748B', fontSize: '0.8rem', fontFamily: 'var(--font-mono)' }}>
                      Target ID: {r.targetId} · Filed: {new Date(r.createdAt).toLocaleString()}
                    </p>
                  </div>

                  {isPending && (
                    <button
                      onClick={() => onReviewReport(r.id)}
                      disabled={actionLoadingId === r.id}
                      type="button"
                      style={{
                        padding: '0.55rem 1.15rem',
                        backgroundColor: '#ECFDF5',
                        color: '#059669',
                        border: '1.5px solid #A7F3D0',
                        fontWeight: '800',
                        fontSize: '0.84rem',
                        cursor: actionLoadingId === r.id ? 'not-allowed' : 'pointer',
                        opacity: actionLoadingId === r.id ? 0.6 : 1,
                      }}
                    >
                      {actionLoadingId === r.id ? 'Saving...' : '✓ Mark Reviewed'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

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
