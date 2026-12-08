import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ReportModal } from '../features/moderation/ReportModal.jsx';
import { moderationApi } from '../api/adminApi.js';

vi.mock('../api/adminApi.js', () => ({
  moderationApi: {
    reportStudent: vi.fn(),
    reportConversation: vi.fn(),
  },
}));

describe('ReportModal — Student & Conversation Reporting', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('submits a student report with preset + details', async () => {
    moderationApi.reportStudent.mockResolvedValue({
      message: 'Report submitted successfully.',
      report: { id: 'rep-1', targetType: 'student', targetId: 'stu-2' },
    });

    const onSubmitted = vi.fn();
    render(
      <ReportModal
        isOpen
        onClose={() => {}}
        targetType="student"
        targetId="stu-2"
        targetLabel="Rohan Patel"
        onSubmitted={onSubmitted}
      />,
    );

    expect(screen.getByText('Report Student')).toBeInTheDocument();
    expect(screen.getByText('Rohan Patel')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Spam / Solicitation' }));
    fireEvent.change(screen.getByPlaceholderText('Describe what happened...'), {
      target: { value: 'Repeated promotional links' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Submit Report' }));

    await waitFor(() => {
      expect(moderationApi.reportStudent).toHaveBeenCalledWith(
        'stu-2',
        'Spam / Solicitation: Repeated promotional links',
      );
    });
    expect(onSubmitted).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Report submitted successfully.')).toBeInTheDocument();
  });

  it('submits a conversation report and surfaces API errors', async () => {
    moderationApi.reportConversation.mockRejectedValueOnce(new Error('Verification required'));

    render(
      <ReportModal
        isOpen
        onClose={() => {}}
        targetType="conversation"
        targetId="conv-9"
        targetLabel="Dev Barot"
      />,
    );

    expect(screen.getByText('Report Conversation')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Harassment or Abuse' }));
    fireEvent.click(screen.getByRole('button', { name: 'Submit Report' }));

    await waitFor(() => {
      expect(moderationApi.reportConversation).toHaveBeenCalledWith('conv-9', 'Harassment or Abuse');
    });
    expect(screen.getByText('Verification required')).toBeInTheDocument();
  });
});

