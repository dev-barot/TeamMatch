export const FEEDBACK_CATEGORIES = Object.freeze([
  'Matching Quality',
  'UI/UX',
  'Team Formation',
  'Bug Report',
  'General',
]);

export class InvalidFeedbackError extends Error {
  constructor(message) {
    super(message);
    this.name = 'InvalidFeedbackError';
  }
}

/**
 * Pure Domain Entity: Feedback
 * Captures structured product feedback submitted by a Student for M9 evaluation.
 */
export class Feedback {
  constructor({
    id,
    studentId,
    rating,
    category = 'General',
    comment,
    createdAt = new Date(),
    updatedAt = new Date(),
  }) {
    if (!id) throw new InvalidFeedbackError('Feedback id is required.');
    if (!studentId) throw new InvalidFeedbackError('Feedback studentId is required.');

    const parsedRating = Number(rating);
    if (!Number.isInteger(parsedRating) || parsedRating < 1 || parsedRating > 5) {
      throw new InvalidFeedbackError('Feedback rating must be an integer between 1 and 5.');
    }

    const cleanCategory = typeof category === 'string' ? category.trim() : 'General';
    if (!FEEDBACK_CATEGORIES.includes(cleanCategory)) {
      throw new InvalidFeedbackError(
        `Invalid feedback category "${category}". Must be one of: ${FEEDBACK_CATEGORIES.join(', ')}.`,
      );
    }

    const cleanComment = typeof comment === 'string' ? comment.trim() : '';
    if (cleanComment.length < 5 || cleanComment.length > 500) {
      throw new InvalidFeedbackError('Feedback comment must be between 5 and 500 characters.');
    }

    this.id = String(id);
    this.studentId = String(studentId);
    this.rating = parsedRating;
    this.category = cleanCategory;
    this.comment = cleanComment;
    this.createdAt = new Date(createdAt);
    this.updatedAt = new Date(updatedAt);
  }

  update({ rating, category, comment }) {
    const next = new Feedback({
      id: this.id,
      studentId: this.studentId,
      rating: rating !== undefined ? rating : this.rating,
      category: category !== undefined ? category : this.category,
      comment: comment !== undefined ? comment : this.comment,
      createdAt: this.createdAt,
      updatedAt: new Date(),
    });
    this.rating = next.rating;
    this.category = next.category;
    this.comment = next.comment;
    this.updatedAt = next.updatedAt;
  }

  toJSON() {
    return {
      id: this.id,
      studentId: this.studentId,
      rating: this.rating,
      category: this.category,
      comment: this.comment,
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString(),
    };
  }
}
