/**
 * Use Case: GetMyFeedback
 * Returns the authenticated Student's submitted feedback if present.
 */
export class GetMyFeedback {
  constructor({ feedbackRepository }) {
    this.feedbackRepo = feedbackRepository;
  }

  async execute({ studentId }) {
    const feedback = await this.feedbackRepo.findByStudentId(studentId);
    return feedback ? feedback.toJSON() : null;
  }
}
