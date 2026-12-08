/**
 * Standardized specialty and weekly commitment options shared across
 * Explore, Applications, Project Details, Project Creation, Profile, and Auth views.
 */

export const SPECIALTIES = ['Frontend', 'Backend', 'ML', 'DevOps', 'UI/UX', 'Other'];

export const COMMITMENT_METADATA = Object.freeze({
  low: {
    value: 'low',
    filterValue: 'LOW',
    hoursRange: '<10 hrs/wk',
    shortHours: '<10h/wk',
    paceLabel: 'Light',
    detailLabel: '<10 hrs/wk (Light)',
    filterLabel: '<10 hrs/wk (Light)',
  },
  medium: {
    value: 'medium',
    filterValue: 'MEDIUM',
    hoursRange: '10–20 hrs/wk',
    shortHours: '10–20h/wk',
    paceLabel: 'Moderate',
    detailLabel: '10–20 hrs/wk (Moderate)',
    filterLabel: '10–20 hrs/wk (Moderate)',
  },
  high: {
    value: 'high',
    filterValue: 'HIGH',
    hoursRange: '20+ hrs/wk',
    shortHours: '20+h/wk',
    paceLabel: 'Intensive',
    detailLabel: '20+ hrs/wk (Intensive)',
    filterLabel: '20+ hrs/wk (Intensive)',
  },
});

export const COMMITMENT_LEVELS = [
  COMMITMENT_METADATA.low,
  COMMITMENT_METADATA.medium,
  COMMITMENT_METADATA.high,
];

export function formatCommitment(level, variant = 'detail') {
  const key = String(level || 'medium').toLowerCase();
  const meta = COMMITMENT_METADATA[key];
  if (!meta) return level || COMMITMENT_METADATA.medium.detailLabel;
  if (variant === 'short') return meta.shortHours;
  if (variant === 'hours') return meta.hoursRange;
  if (variant === 'pace') return meta.paceLabel;
  return meta.detailLabel;
}
