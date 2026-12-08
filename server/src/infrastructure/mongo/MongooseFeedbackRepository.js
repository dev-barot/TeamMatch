import { FeedbackRepository } from '../../ports/FeedbackRepository.js';
import { Feedback } from '../../domain/feedback/Feedback.js';
import { FeedbackModel } from './schemas/FeedbackModel.js';

export class MongooseFeedbackRepository extends FeedbackRepository {
  _toDomain(doc) {
    if (!doc) return null;
    return new Feedback({
      id: doc._id,
      studentId: doc.studentId,
      rating: doc.rating,
      category: doc.category,
      comment: doc.comment,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    });
  }

  async save(feedback) {
    await FeedbackModel.findOneAndUpdate(
      { studentId: feedback.studentId },
      {
        $set: {
          _id: feedback.id,
          studentId: feedback.studentId,
          rating: feedback.rating,
          category: feedback.category,
          comment: feedback.comment,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
  }

  async findByStudentId(studentId) {
    const doc = await FeedbackModel.findOne({ studentId: String(studentId) }).lean();
    return this._toDomain(doc);
  }

  async findAll({ limit = 200, offset = 0 } = {}) {
    const docs = await FeedbackModel.find({})
      .sort({ updatedAt: -1 })
      .skip(offset)
      .limit(limit)
      .lean();
    return docs.map((d) => this._toDomain(d));
  }
}
