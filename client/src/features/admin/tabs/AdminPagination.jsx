import React, { useState } from 'react';

export const ADMIN_PAGE_SIZE_OPTIONS = [5, 10, 15];

/**
 * Pure pagination helper hook with automatic page clamping and page-size reset.
 */
export function useAdminPagination(items = [], defaultPageSize = 10) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);

  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const pagedItems = items.slice(startIndex, startIndex + pageSize);

  const handlePageSizeChange = (nextSize) => {
    setPageSize(Number(nextSize));
    setPage(1);
  };

  return {
    page: safePage,
    pageSize,
    totalPages,
    totalItems,
    pagedItems,
    setPage,
    setPageSize: handlePageSizeChange,
  };
}

/**
 * Reusable pagination bar for Admin tabs (default 10 records, selectable 5 / 10 / 15).
 */
export function AdminPagination({
  page,
  pageSize,
  totalPages,
  totalItems,
  onPageChange,
  onPageSizeChange,
}) {
  if (totalItems === 0) return null;

  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, totalItems);

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '0.75rem',
        padding: '0.75rem 1rem',
        backgroundColor: '#FFFFFF',
        border: '1.5px solid #0F1B33',
        boxShadow: '2px 2px 0px #0F1B33',
      }}
    >
      <div style={{ fontSize: '0.82rem', fontWeight: '700', color: '#475569' }}>
        Showing <span style={{ color: '#0F1B33', fontWeight: '900' }}>{start}–{end}</span> of{' '}
        <span style={{ color: '#0F1B33', fontWeight: '900' }}>{totalItems}</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', fontWeight: '700', color: '#475569' }}>
          <span>Rows:</span>
          <select
            aria-label="Records per page"
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            style={{
              padding: '0.3rem 0.5rem',
              border: '1.5px solid #0F1B33',
              backgroundColor: '#FFFFFF',
              color: '#0F1B33',
              fontWeight: '800',
              fontSize: '0.8rem',
              cursor: 'pointer',
            }}
          >
            {ADMIN_PAGE_SIZE_OPTIONS.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <button
            type="button"
            onClick={() => onPageChange(Math.max(1, page - 1))}
            disabled={page <= 1}
            style={{
              padding: '0.35rem 0.75rem',
              border: '1.5px solid #0F1B33',
              backgroundColor: page <= 1 ? '#F1F5F9' : '#FFFFFF',
              color: page <= 1 ? '#94A3B8' : '#0F1B33',
              fontWeight: '800',
              fontSize: '0.78rem',
              cursor: page <= 1 ? 'not-allowed' : 'pointer',
            }}
          >
            Prev
          </button>

          <span style={{ fontSize: '0.8rem', fontWeight: '800', color: '#0F1B33', padding: '0 0.35rem' }}>
            Page {page} of {totalPages}
          </span>

          <button
            type="button"
            onClick={() => onPageChange(Math.min(totalPages, page + 1))}
            disabled={page >= totalPages}
            style={{
              padding: '0.35rem 0.75rem',
              border: '1.5px solid #0F1B33',
              backgroundColor: page >= totalPages ? '#F1F5F9' : '#FFFFFF',
              color: page >= totalPages ? '#94A3B8' : '#0F1B33',
              fontWeight: '800',
              fontSize: '0.78rem',
              cursor: page >= totalPages ? 'not-allowed' : 'pointer',
            }}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

