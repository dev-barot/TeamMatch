import { SCORING_WEIGHTS, COMMITMENT_HOURS } from '../weights.js';

/**
 * Scoring Rule: Availability Fits
 * Awards up to +10 points proportionally (weeklyAvailability / targetHours, capped at 1)
 * once the Student meets at least 50% (AVAILABILITY_MIN_RATIO) of the Commitment Level target.
 * Reason text example: "Available 10h/week for a medium commitment"
 */
export const availabilityFits = {
  name: 'availabilityFits',
  evaluate(student, project) {
    const weeklyAvailability = student?.profile?.weeklyAvailability;
    if (weeklyAvailability === undefined || weeklyAvailability === null) {
      return null;
    }

    const commitmentLevel = project?.commitmentLevel || 'medium';
    const targetHours = COMMITMENT_HOURS[commitmentLevel] || COMMITMENT_HOURS.medium;
    const ratio = weeklyAvailability / targetHours;

    if (ratio >= SCORING_WEIGHTS.AVAILABILITY_MIN_RATIO) {
      return {
        points: Math.round(Math.min(1, ratio) * SCORING_WEIGHTS.AVAILABILITY_FITS),
        reason: `Available ${weeklyAvailability}h/week for a ${commitmentLevel} commitment`,
      };
    }

    return null;
  },
};
