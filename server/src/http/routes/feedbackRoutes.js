import { Router } from 'express';
import { z } from 'zod';
import { FEEDBACK_CATEGORIES, InvalidFeedbackError } from '../../domain/feedback/Feedback.js';

const SubmitFeedbackDto = z.object({
  rating: z.coerce.number().int().min(1, 'Rating must be between 1 and 5.').max(5, 'Rating must be between 1 and 5.'),
  category: z.enum(FEEDBACK_CATEGORIES).optional().default('General'),
  comment: z.string().trim().min(5, 'Feedback comment must be at least 5 characters.').max(500, 'Feedback comment cannot exceed 500 characters.'),
});

/**
 * Student Feedback Routes (M9)
 */
export function createFeedbackRouter({
  submitFeedbackUseCase,
  getMyFeedbackUseCase,
  requireAuth,
}) {
  const router = Router();

  // GET /feedback/me — get signed-in student's submitted feedback
  router.get('/me', requireAuth, async (req, res) => {
    try {
      const feedback = await getMyFeedbackUseCase.execute({ studentId: req.user.id });
      res.status(200).json({ feedback });
    } catch (err) {
      res.status(500).json({ error: err.message || 'Failed to load feedback.' });
    }
  });

  // POST /feedback — submit or update platform feedback
  router.post('/', requireAuth, async (req, res) => {
    const parse = SubmitFeedbackDto.safeParse(req.body);
    if (!parse.success) {
      return res.status(400).json({ error: parse.error.errors[0].message });
    }

    try {
      const feedback = await submitFeedbackUseCase.execute({
        studentId: req.user.id,
        rating: parse.data.rating,
        category: parse.data.category,
        comment: parse.data.comment,
      });
      res.status(201).json({ message: 'Thank you for your feedback.', feedback });
    } catch (err) {
      if (err instanceof InvalidFeedbackError) {
        return res.status(400).json({ error: err.message });
      }
      if (err.message === 'Student account not found.') {
        return res.status(404).json({ error: err.message });
      }
      res.status(500).json({ error: err.message || 'Failed to submit feedback.' });
    }
  });

  return router;
}
