import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ProfileView } from '../features/dashboard/ProfileView.jsx';
import { SkillSelector } from '../components/ui/SkillSelector.jsx';

describe('ProfileView — Conditional Bio Prompt', () => {
  it('prompts student to complete bio when bio is empty', () => {
    render(
      <ProfileView
        currentUser={{ name: 'Jay Barot', email: '202512070@dau.ac.in' }}
        userProfile={{ specialty: 'Frontend', skills: ['react'], weeklyAvailability: 10, workingStyle: 'collaborative', experienceLevel: 'intermediate', bio: '' }}
        onOpenEditProfile={vi.fn()}
      />,
    );

    expect(screen.getByText(/Add a short bio so team leads can get to know you/i)).toBeInTheDocument();
  });

  it('hides the Add bio prompt once bio is filled', () => {
    render(
      <ProfileView
        currentUser={{ name: 'Jay Barot', email: '202512070@dau.ac.in' }}
        userProfile={{ specialty: 'Frontend', skills: ['react'], weeklyAvailability: 10, workingStyle: 'collaborative', experienceLevel: 'intermediate', bio: 'Building React web apps.' }}
        onOpenEditProfile={vi.fn()}
      />,
    );

    expect(screen.queryByText(/Add a short bio so team leads can get to know you/i)).not.toBeInTheDocument();
    expect(screen.getByText('100%')).toBeInTheDocument();
  });
});

describe('SkillSelector — Standardized Dropdown Addition & Removal', () => {
  it('adds a selected skill when not already present and prevents case-insensitive duplicates', () => {
    const onChange = vi.fn();
    render(<SkillSelector skills={['react']} onChange={onChange} />);

    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: 'React' } });
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.change(select, { target: { value: 'Node.js' } });
    expect(onChange).toHaveBeenCalledWith(['react', 'Node.js']);
  });

  it('removes an existing skill when clicking its remove button', () => {
    const onChange = vi.fn();
    render(<SkillSelector skills={['react', 'Node.js']} onChange={onChange} />);

    fireEvent.click(screen.getByRole('button', { name: /Remove react/i }));
    expect(onChange).toHaveBeenCalledWith(['Node.js']);
  });
});

describe('ProfileView — Platform Feedback Form & Submitted State', () => {
  it('submits student feedback via feedbackService and transitions to Feedback Submitted summary', async () => {
    const feedbackService = {
      getMyFeedback: vi.fn().mockResolvedValue({ feedback: null }),
      submitFeedback: vi.fn().mockResolvedValue({
        feedback: {
          id: 'fb-ui-1',
          rating: 5,
          category: 'Matching Quality',
          comment: 'Reason breakdowns made choosing a team quick and clear.',
        },
      }),
    };

    render(
      <ProfileView
        currentUser={{ id: 'stu-ui-1', name: 'Jay Barot', email: '202512070@dau.ac.in' }}
        userProfile={{ specialty: 'Frontend', skills: ['react'], weeklyAvailability: 10, workingStyle: 'collaborative', experienceLevel: 'intermediate', bio: 'Building web apps.' }}
        onOpenEditProfile={vi.fn()}
        feedbackService={feedbackService}
      />,
    );

    const textarea = await screen.findByPlaceholderText(/Share what felt helpful/i);
    fireEvent.change(screen.getByLabelText('Feedback category'), { target: { value: 'Matching Quality' } });
    fireEvent.change(textarea, { target: { value: 'Reason breakdowns made choosing a team quick and clear.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Submit Feedback' }));

    await waitFor(() => {
      expect(feedbackService.submitFeedback).toHaveBeenCalledWith({
        rating: 5,
        category: 'Matching Quality',
        comment: 'Reason breakdowns made choosing a team quick and clear.',
      });
    });
    expect(screen.getByText(/Feedback Submitted \(5\/5/i)).toBeInTheDocument();
  });
});
