import React from 'react';
import { IconSearch } from '../../../components/ui/Icons.jsx';
import { VerificationBadge } from '../../../components/ui/VerificationBadge.jsx';
import { useAdminPagination, AdminPagination } from './AdminPagination.jsx';

export function AdminAccountsTab({
  accounts,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  typeFilter,
  onTypeFilterChange,
  onRefresh,
  onVerifyStudent,
  onDeactivateStudent,
  onReactivateStudent,
  actionLoadingId = null,
}) {
  const { page, pageSize, totalPages, totalItems, pagedItems, setPage, setPageSize } = useAdminPagination(
    accounts,
    10,
    `${search}|${statusFilter}|${typeFilter}`,
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: '900', color: '#0F1B33', margin: '0 0 4px 0' }}>
            Student & Account Directory
          </h2>
          <p style={{ margin: 0, color: '#64748B', fontSize: '0.88rem' }}>
            Manage student profiles, verify identity credentials, and control access permissions.
          </p>
        </div>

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
          ↻ Refresh Directory
        </button>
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
            placeholder="Search name or email address..."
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
          <option value="Active">Active</option>
          <option value="Deactivated">Deactivated</option>
          <option value="Unverified">Unverified</option>
        </select>

        <select
          value={typeFilter}
          onChange={(e) => onTypeFilterChange(e.target.value)}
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
          <option value="All">All Roles</option>
          <option value="Student">Students Only</option>
          <option value="Admin">Admins Only</option>
        </select>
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
              <th style={{ padding: '0.75rem 1rem', fontWeight: '900', color: '#0F1B33', fontSize: '0.8rem', letterSpacing: '0.05em' }}>NAME</th>
              <th style={{ padding: '0.75rem 1rem', fontWeight: '900', color: '#0F1B33', fontSize: '0.8rem', letterSpacing: '0.05em' }}>EMAIL</th>
              <th style={{ padding: '0.75rem 1rem', fontWeight: '900', color: '#0F1B33', fontSize: '0.8rem', letterSpacing: '0.05em' }}>ROLE</th>
              <th style={{ padding: '0.75rem 1rem', fontWeight: '900', color: '#0F1B33', fontSize: '0.8rem', letterSpacing: '0.05em' }}>STATUS</th>
              <th style={{ padding: '0.75rem 1rem', fontWeight: '900', color: '#0F1B33', fontSize: '0.8rem', letterSpacing: '0.05em' }}>JOINED</th>
              <th style={{ padding: '0.75rem 1rem', fontWeight: '900', color: '#0F1B33', fontSize: '0.8rem', letterSpacing: '0.05em', textAlign: 'right' }}>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {accounts.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ padding: '2rem', textAlign: 'center', color: '#64748B' }}>
                  No accounts match your query.
                </td>
              </tr>
            ) : (
              pagedItems.map((acc) => {
                const isAccAdmin = acc.accountType === 'admin';
                return (
                  <tr key={acc.id} style={{ borderBottom: '1px solid #EEF2F6' }}>
                    <td style={{ padding: '0.85rem 1rem', fontWeight: '800', color: '#0F1B33' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div
                          style={{
                            width: '26px',
                            height: '26px',
                            backgroundColor: isAccAdmin ? '#F59E0B' : '#EEF2FF',
                            color: isAccAdmin ? '#0F1B33' : '#1F4FE0',
                            border: '1px solid #0F1B33',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.72rem',
                            fontWeight: '900',
                          }}
                        >
                          {(acc.name || 'U').slice(0, 1)}
                        </div>
                        <span>{acc.name}</span>
                        {!isAccAdmin && acc.isCampusVerified && (
                          <VerificationBadge isCampusVerified={acc.isCampusVerified} compact />
                        )}
                      </div>
                    </td>
                    <td style={{ padding: '0.85rem 1rem', color: '#475569', fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>
                      {acc.email}
                    </td>
                    <td style={{ padding: '0.85rem 1rem' }}>
                      <span
                        style={{
                          padding: '2px 8px',
                          fontSize: '0.72rem',
                          fontWeight: '800',
                          backgroundColor: isAccAdmin ? '#EFF6FF' : '#F8FAFC',
                          color: isAccAdmin ? '#1F4FE0' : '#475569',
                          border: `1px solid ${isAccAdmin ? '#BFDBFE' : '#E2E8F0'}`,
                        }}
                      >
                        {acc.accountType}
                      </span>
                    </td>
                    <td style={{ padding: '0.85rem 1rem' }}>
                      {!acc.isActive ? (
                        <span style={{ padding: '2px 8px', fontSize: '0.72rem', fontWeight: '800', backgroundColor: '#FEF2F2', color: '#DC2626', border: '1px solid #FECACA' }}>
                          Deactivated
                        </span>
                      ) : !acc.isEmailVerified ? (
                        <span style={{ padding: '2px 8px', fontSize: '0.72rem', fontWeight: '800', backgroundColor: '#FFFBEB', color: '#B45309', border: '1px solid #FDE68A' }}>
                          Unverified
                        </span>
                      ) : (
                        <span style={{ padding: '2px 8px', fontSize: '0.72rem', fontWeight: '800', backgroundColor: '#ECFDF5', color: '#059669', border: '1px solid #A7F3D0' }}>
                          Active
                        </span>
                      )}
                    </td>
                    <td style={{ padding: '0.85rem 1rem', color: '#64748B', fontSize: '0.82rem' }}>
                      {acc.createdAt ? new Date(acc.createdAt).toLocaleDateString() : 'N/A'}
                    </td>
                    <td style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '6px' }}>
                        {!isAccAdmin && !acc.isEmailVerified && (
                          <button
                            onClick={() => onVerifyStudent(acc.id, acc.name)}
                            disabled={actionLoadingId === acc.id}
                            type="button"
                            style={{ padding: '3px 8px', backgroundColor: '#ECFDF5', color: '#059669', border: '1px solid #A7F3D0', fontSize: '0.76rem', fontWeight: '800', cursor: actionLoadingId === acc.id ? 'not-allowed' : 'pointer', opacity: actionLoadingId === acc.id ? 0.6 : 1 }}
                          >
                            Verify
                          </button>
                        )}
                        {!isAccAdmin && acc.isActive && (
                          <button
                            onClick={() => onDeactivateStudent(acc.id, acc.name)}
                            disabled={actionLoadingId === acc.id}
                            type="button"
                            style={{ padding: '3px 8px', backgroundColor: '#FEF2F2', color: '#DC2626', border: '1px solid #FECACA', fontSize: '0.76rem', fontWeight: '800', cursor: actionLoadingId === acc.id ? 'not-allowed' : 'pointer', opacity: actionLoadingId === acc.id ? 0.6 : 1 }}
                          >
                            Deactivate
                          </button>
                        )}
                        {!isAccAdmin && !acc.isActive && (
                          <button
                            onClick={() => onReactivateStudent(acc.id, acc.name)}
                            disabled={actionLoadingId === acc.id}
                            type="button"
                            style={{ padding: '3px 8px', backgroundColor: '#EFF6FF', color: '#1F4FE0', border: '1px solid #BFDBFE', fontSize: '0.76rem', fontWeight: '800', cursor: actionLoadingId === acc.id ? 'not-allowed' : 'pointer', opacity: actionLoadingId === acc.id ? 0.6 : 1 }}
                          >
                            Reactivate
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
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
