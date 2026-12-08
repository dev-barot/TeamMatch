import crypto from 'node:crypto';
import { Feedback } from '../../domain/feedback/Feedback.js';

/**
 * Use Case: SubmitFeedback
 * Authenticated Student submits or updates their platform evaluation feedback (M9).
 */
export class SubmitFeedback {
  constructor({
    feedbackRepository,
    studentRepository,
    idGenerator = () => crypto.randomUUID(),
  }) {
    this.feedbackRepo = feedbackRepository;
    this.studentRepo = studentRepository;
    this.idGenerator = idGenerator;
  }

  async execute({ studentId, rating, category, comment }) {
    const student = await this.studentRepo.findById(studentId);
    if (!student) {
      throw new Error('Student account not found.');
    }

    const existing = await this.feedbackRepo.findByStudentId(studentId);
    if (existing) {
      existing.update({ rating, category, comment });
      await this.feedbackRepo.save(existing);
      return existing.toJSON();
    }

    const feedback = new Feedback({
      id: this.idGenerator(),
      studentId,
      rating,
      category,
      comment,
    });
    await this.feedbackRepo.save(feedback);
    return feedback.toJSON();
  }
}
