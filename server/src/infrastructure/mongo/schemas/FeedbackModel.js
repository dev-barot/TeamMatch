import mongoose from 'mongoose';

const FeedbackSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    studentId: { type: String, required: true, unique: true, index: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    category: { type: String, default: 'General' },
    comment: { type: String, required: true, maxLength: 500 },
  },
  {
    timestamps: true,
    _id: false,
  },
);

export const FeedbackModel =
  mongoose.models.Feedback || mongoose.model('Feedback', FeedbackSchema);
