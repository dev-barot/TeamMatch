import React from 'react';
import { useAdminPagination, AdminPagination } from './AdminPagination.jsx';

export function AdminAuditTab({ auditLogs, onExportAudit }) {
  const { page, pageSize, totalPages, totalItems, pagedItems, setPage, setPageSize } = useAdminPagination(auditLogs, 10);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: '900', color: '#0F1B33', margin: '0 0 4px 0' }}>
            Platform Audit Log
          </h2>
          <p style={{ margin: 0, color: '#64748B', fontSize: '0.88rem' }}>
            Persisted administrative audit trail recording account status changes, project closures, and report reviews.
          </p>
        </div>

        <button
          onClick={onExportAudit}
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
          Export Audit Records
        </button>
      </div>

      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '1.5px solid #0F1B33',
          boxShadow: '3px 3px 0px #0F1B33',
          overflowX: 'auto',
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem' }}>
          <thead>
            <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1.5px solid #0F1B33' }}>
              <th style={{ padding: '0.75rem 1rem', fontWeight: '900', color: '#0F1B33', fontSize: '0.8rem', letterSpacing: '0.05em' }}>TIMESTAMP</th>
              <th style={{ padding: '0.75rem 1rem', fontWeight: '900', color: '#0F1B33', fontSize: '0.8rem', letterSpacing: '0.05em' }}>ACTION</th>
              <th style={{ padding: '0.75rem 1rem', fontWeight: '900', color: '#0F1B33', fontSize: '0.8rem', letterSpacing: '0.05em' }}>CATEGORY</th>
              <th style={{ padding: '0.75rem 1rem', fontWeight: '900', color: '#0F1B33', fontSize: '0.8rem', letterSpacing: '0.05em' }}>DETAIL</th>
            </tr>
          </thead>
          <tbody>
            {pagedItems.map((log) => (
              <tr key={log.id} style={{ borderBottom: '1px solid #EEF2F6' }}>
                <td style={{ padding: '0.85rem 1rem', fontFamily: 'var(--font-mono)', fontSize: '0.82rem', color: '#64748B' }}>
                  {log.timestamp || (log.createdAt ? new Date(log.createdAt).toLocaleString() : '—')}
                </td>
                <td style={{ padding: '0.85rem 1rem', fontWeight: '800', color: '#0F1B33' }}>
                  {log.action}
                </td>
                <td style={{ padding: '0.85rem 1rem' }}>
                  <span
                    style={{
                      padding: '2px 8px',
                      fontSize: '0.72rem',
                      fontWeight: '800',
                      backgroundColor: '#EFF6FF',
                      color: '#1F4FE0',
                      border: '1px solid #BFDBFE',
                      textTransform: 'uppercase',
                    }}
                  >
                    {log.category}
                  </span>
                </td>
                <td style={{ padding: '0.85rem 1rem', color: '#334155' }}>
                  {log.detail}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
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
