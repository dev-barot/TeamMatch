import React from 'react';
import { IconCheck } from './Icons.jsx';

/**
 * Displays a 'Campus Verified' badge exclusively for verified institutional emails
 * (.edu, .edu.in, .ac.in, .in). Non-campus PIN-verified accounts show no badge publicly;
 * optional showUnverified renders an 'Unverified' indicator only in admin/self views.
 */
export function VerificationBadge({
  isCampusVerified = false,
  isEmailVerified = false,
  showUnverified = false,
  compact = false,
}) {
  if (isCampusVerified) {
    return (
      <span
        title="Verified institutional campus email"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '4px',
          padding: compact ? '2px 7px' : '3px 9px',
          backgroundColor: '#ECFDF5',
          border: '1px solid #10B981',
          color: '#065F46',
          fontSize: compact ? '0.68rem' : '0.74rem',
          fontWeight: '800',
          letterSpacing: '0.02em',
          whiteSpace: 'nowrap',
        }}
      >
        <IconCheck size={compact ? 11 : 12} color="#059669" />
        <span>Campus Verified</span>
      </span>
    );
  }

  if (showUnverified && !isEmailVerified) {
    return (
      <span
        title="Email verification pending"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '4px',
          padding: compact ? '2px 7px' : '3px 9px',
          backgroundColor: '#FFFBEB',
          border: '1px solid #FDE68A',
          color: '#B45309',
          fontSize: compact ? '0.68rem' : '0.74rem',
          fontWeight: '800',
          letterSpacing: '0.02em',
          whiteSpace: 'nowrap',
        }}
      >
        <span>Unverified</span>
      </span>
    );
  }

  return null;
}
