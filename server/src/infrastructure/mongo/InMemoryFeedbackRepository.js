import { FeedbackRepository } from '../../ports/FeedbackRepository.js';
import { Feedback } from '../../domain/feedback/Feedback.js';

export class InMemoryFeedbackRepository extends FeedbackRepository {
  constructor() {
    super();
    this.store = new Map();
  }

  async save(feedback) {
    this.store.set(
      feedback.id,
      new Feedback({
        id: feedback.id,
        studentId: feedback.studentId,
        rating: feedback.rating,
        category: feedback.category,
        comment: feedback.comment,
        createdAt: feedback.createdAt,
        updatedAt: feedback.updatedAt,
      }),
    );
  }

  async findByStudentId(studentId) {
    const targetId = String(studentId);
    for (const item of this.store.values()) {
      if (item.studentId === targetId) return item;
    }
    return null;
  }

  async findAll({ limit = 200, offset = 0 } = {}) {
    const all = Array.from(this.store.values()).sort((a, b) => b.updatedAt - a.updatedAt);
    return all.slice(offset, offset + limit);
  }
}
