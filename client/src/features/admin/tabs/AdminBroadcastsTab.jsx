import React from 'react';
import { IconPlus } from '../../../components/ui/Icons.jsx';
import { useAdminPagination, AdminPagination } from './AdminPagination.jsx';

export function AdminBroadcastsTab({ announcements, onOpenComposer, onDeleteAnnouncement }) {
  const { page, pageSize, totalPages, totalItems, pagedItems, setPage, setPageSize } = useAdminPagination(announcements, 10);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: '900', color: '#0F1B33', margin: '0 0 4px 0' }}>
            Campus Broadcasts & Alerts
          </h2>
          <p style={{ margin: 0, color: '#64748B', fontSize: '0.88rem' }}>
            Dispatch global banners and notifications across all student dashboards.
          </p>
        </div>

        <button
          onClick={onOpenComposer}
          type="button"
          style={{
            padding: '0.55rem 1.25rem',
            backgroundColor: '#1F4FE0',
            color: '#FFFFFF',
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
          <IconPlus size={16} color="#FFFFFF" /> Create New Broadcast
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {announcements.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', background: '#FFFFFF', border: '1.5px dashed #CBD5E1', color: '#64748B' }}>
            No announcements currently dispatched.
          </div>
        ) : (
          pagedItems.map((bc) => {
            const isUrgent = bc.type === 'urgent';
            const isDeadline = bc.type === 'deadline';
            const borderAccent = isUrgent ? '#DC2626' : isDeadline ? '#D97706' : '#1F4FE0';
            const bgAccent = isUrgent ? '#FEF2F2' : isDeadline ? '#FFFBEB' : '#EFF6FF';
            return (
              <div
                key={bc.id}
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1.5px solid #0F1B33',
                  borderLeft: `5px solid ${borderAccent}`,
                  padding: '1.25rem 1.5rem',
                  boxShadow: '2px 2px 0px #0F1B33',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                      <span
                        style={{
                          padding: '2px 8px',
                          fontSize: '0.72rem',
                          fontWeight: '900',
                          backgroundColor: bgAccent,
                          color: borderAccent,
                          border: `1px solid ${borderAccent}`,
                          textTransform: 'uppercase',
                        }}
                      >
                        {bc.type}
                      </span>
                      <span style={{ fontSize: '0.78rem', color: '#64748B', fontFamily: 'var(--font-mono)' }}>
                        {new Date(bc.createdAt).toLocaleString()} · Author: {bc.author}
                      </span>
                    </div>

                    <h3 style={{ fontSize: '1.18rem', fontWeight: '900', color: '#0F1B33', margin: '0 0 6px 0' }}>
                      {bc.title}
                    </h3>

                    <p style={{ margin: 0, color: '#334155', fontSize: '0.9rem', lineHeight: 1.5 }}>
                      {bc.message}
                    </p>
                  </div>

                  <button
                    onClick={() => onDeleteAnnouncement(bc.id)}
                    type="button"
                    style={{
                      padding: '0.45rem 0.85rem',
                      backgroundColor: '#FFFFFF',
                      color: '#B91C1C',
                      border: '1.5px solid #FECACA',
                      fontWeight: '800',
                      fontSize: '0.78rem',
                      cursor: 'pointer',
                    }}
                  >
                    Expire / Delete
                  </button>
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
