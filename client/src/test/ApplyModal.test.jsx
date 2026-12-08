import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ApplyModal } from '../features/applications/ApplyModal.jsx';

const mockProject = {
  id: 'proj_001',
  title: 'AI Tutor App',
  positions: [
    { specialty: 'Backend', headcount: 2, filledCount: 0, remaining: 2 },
    { specialty: 'Frontend', headcount: 1, filledCount: 0, remaining: 1 },
  ],
};

const mockUserVerified = {
  id: 'student_001',
  name: 'Alice',
  isEmailVerified: true,
  profile: { specialty: 'Backend' },
};

const mockUserUnverified = {
  id: 'student_002',
  name: 'Bob',
  isEmailVerified: false,
};

describe('ApplyModal — Apply button states', () => {
  let onClose, onSuccess, stubApi;

  beforeEach(() => {
    onClose = vi.fn();
    onSuccess = vi.fn();
    stubApi = { apply: vi.fn() };
  });

  it('renders "Apply to Project" heading with project title', () => {
    render(
      <ApplyModal project={mockProject} currentUser={mockUserVerified} onClose={onClose} onSuccess={onSuccess} api={stubApi} />,
    );
    expect(screen.getByText('Apply to Project')).toBeInTheDocument();
    expect(screen.getByText('AI Tutor App')).toBeInTheDocument();
  });

  it('shows available positions as options', () => {
    render(
      <ApplyModal project={mockProject} currentUser={mockUserVerified} onClose={onClose} onSuccess={onSuccess} api={stubApi} />,
    );
    expect(screen.getByRole('option', { name: /Backend/i })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /Frontend/i })).toBeInTheDocument();
  });

  it('Close button has accessible aria-label and closes modal', () => {
    render(
      <ApplyModal project={mockProject} currentUser={mockUserVerified} onClose={onClose} onSuccess={onSuccess} api={stubApi} />,
    );
    fireEvent.click(screen.getByRole('button', { name: /close apply modal/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('Submit button is disabled and shows warning when email is unverified (Rule R5)', () => {
    render(
      <ApplyModal project={mockProject} currentUser={mockUserUnverified} onClose={onClose} onSuccess={onSuccess} api={stubApi} />,
    );
    const submitBtn = screen.getByText(/Submit Application/i).closest('button');
    expect(submitBtn).toBeDisabled();
    expect(screen.getByText(/email is unverified/i)).toBeInTheDocument();
  });

  it('Submit button shows Submitting state and stays disabled while in-flight', async () => {
    let resolveApply;
    stubApi.apply.mockImplementation(() => new Promise((resolve) => { resolveApply = resolve; }));

    render(
      <ApplyModal project={mockProject} currentUser={mockUserVerified} onClose={onClose} onSuccess={onSuccess} api={stubApi} />,
    );

    fireEvent.click(screen.getByText(/Submit Application/i).closest('button'));

    await waitFor(() => {
      const inFlightBtn = screen.getByText(/Submitting/i).closest('button');
      expect(inFlightBtn).toBeDisabled();
    });

    resolveApply({ message: 'Done', application: { id: 'app_001' } });
  });

  it('shows error message when submission is rejected (Rule R1 guard)', async () => {
    stubApi.apply.mockRejectedValue(
      new Error('You already have a Pending Application for this project.'),
    );
    render(
      <ApplyModal project={mockProject} currentUser={mockUserVerified} onClose={onClose} onSuccess={onSuccess} api={stubApi} />,
    );
    fireEvent.click(screen.getByText(/Submit Application/i).closest('button'));
    await waitFor(() => {
      expect(screen.getByText(/already have a Pending Application/i)).toBeInTheDocument();
    });
  });

  it('notifies parent after successful application', async () => {
    const fakeApplication = { id: 'app_001', status: 'pending' };
    stubApi.apply.mockResolvedValue({ message: 'Applied!', application: fakeApplication });
    render(
      <ApplyModal project={mockProject} currentUser={mockUserVerified} onClose={onClose} onSuccess={onSuccess} api={stubApi} />,
    );
    fireEvent.click(screen.getByText(/Submit Application/i).closest('button'));
    await waitFor(() => expect(onSuccess).toHaveBeenCalledWith(fakeApplication), { timeout: 2000 });
  });
});
