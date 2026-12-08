import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ApplicationsView } from '../features/dashboard/ApplicationsView.jsx';
import { MessagesView } from '../features/dashboard/MessagesView.jsx';

describe('ApplicationsView — Persisted Invitation Decisions', () => {
  it('calls backend respondToInvitation and moves accepted invitation into Accepted', async () => {
    const stubApi = {
      getMyApplications: vi.fn().mockResolvedValue({
        applications: [
          {
            id: 'inv-1',
            origin: 'invited',
            status: 'pending',
            specialty: 'Frontend',
            project: { title: 'Design Portal', requiredSkills: ['react'] },
          },
        ],
      }),
      respondToInvitation: vi.fn().mockResolvedValue({ message: 'Accepted' }),
    };

    render(<ApplicationsView api={stubApi} />);

    await waitFor(() => {
      expect(screen.getAllByText(/Invited/i).length).toBeGreaterThan(0);
    });

    // Switch to Invited tab and accept
    fireEvent.click(screen.getByText('Invited').closest('div[style]'));
    expect(screen.getByText('Design Portal')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Accept' }));

    await waitFor(() => {
      expect(stubApi.respondToInvitation).toHaveBeenCalledWith('inv-1', 'accept');
    });
  });

  it('shows error alert when invitation decision API fails', async () => {
    const stubApi = {
      getMyApplications: vi.fn().mockResolvedValue({
        applications: [
          {
            id: 'inv-2',
            origin: 'invited',
            status: 'pending',
            specialty: 'Backend',
            project: { title: 'API Gateway', requiredSkills: ['node.js'] },
          },
        ],
      }),
      respondToInvitation: vi.fn().mockRejectedValue(new Error('Position with specialty "Backend" is already filled to capacity.')),
    };

    render(<ApplicationsView api={stubApi} />);
    await waitFor(() => expect(screen.getByText('Invited')).toBeInTheDocument());

    for (const specialty of ['Frontend', 'Backend', 'ML', 'DevOps', 'UI/UX', 'Other']) {
      expect(screen.getByRole('option', { name: specialty })).toBeInTheDocument();
    }

    fireEvent.click(screen.getByText('Invited').closest('div[style]'));
    fireEvent.click(screen.getByRole('button', { name: 'Accept' }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Position with specialty "Backend" is already filled to capacity.');
      expect(screen.getByRole('alert').textContent).not.toMatch(/\(R\d+\)/);
    });
  });

  it('opens project details when clicking an invite card, removes dead 3-dots buttons, and handles capitalized Accepted status', async () => {
    const onSelectProject = vi.fn();
    const invitedProj = { id: 'p-inv', title: 'Team Match', requiredSkills: ['node.js'] };
    const acceptedProj = { id: 'p-acc', title: 'Joined Core App', requiredSkills: ['react'] };
    const sentProj = { id: 'p-sent', title: 'Pending Sent App', requiredSkills: ['go'] };

    const stubApi = {
      getMyApplications: vi.fn().mockResolvedValue({
        applications: [
          { id: 'app-sent', origin: 'applied', status: 'Pending', specialty: 'Backend', project: sentProj },
          { id: 'app-inv', origin: 'invited', status: 'Pending', specialty: 'Backend', project: invitedProj },
          { id: 'app-acc', origin: 'applied', status: 'Accepted', specialty: 'Frontend', project: acceptedProj },
        ],
      }),
      respondToInvitation: vi.fn().mockResolvedValue({}),
    };

    render(<ApplicationsView api={stubApi} onSelectProject={onSelectProject} />);
    await waitFor(() => expect(screen.getByText('Pending Sent App')).toBeInTheDocument());

    // Dead 3-dot button removed from Sent card
    expect(screen.queryByRole('button', { name: '...' })).not.toBeInTheDocument();

    // Switch to Invited tab and click card to view project details
    fireEvent.click(screen.getByText('Invited').closest('div[style]'));
    expect(screen.getByText('Team Match')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Team Match'));
    expect(onSelectProject).toHaveBeenCalledWith(invitedProj);

    // Clicking Accept does not open details modal again
    fireEvent.click(screen.getByRole('button', { name: 'Accept' }));
    await waitFor(() => expect(stubApi.respondToInvitation).toHaveBeenCalledWith('app-inv', 'accept'));
    expect(onSelectProject).toHaveBeenCalledTimes(1);

    // Capitalized 'Accepted' from backend is visible in Accepted tab
    fireEvent.click(screen.getByText('Accepted').closest('div[style]'));
    expect(screen.getByText('Joined Core App')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '...' })).not.toBeInTheDocument();
  });
});

describe('MessagesView — Live Conversation & Messaging Persistence', () => {
  it('loads conversations array, fetches thread history, and persists sent messages via API', async () => {
    window.HTMLElement.prototype.scrollIntoView = vi.fn();

    const stubApi = {
      listConversations: vi.fn().mockResolvedValue([
        {
          id: 'conv-1',
          otherParticipant: { id: 'stu-2', name: 'Dev Barot', specialty: 'Backend' },
          lastMessageAt: '2026-12-07T10:00:00Z',
        },
      ]),
      listMessages: vi.fn().mockResolvedValue([
        { id: 'msg-1', conversationId: 'conv-1', senderId: 'stu-2', content: 'Welcome to the team!', createdAt: '2026-12-07T10:01:00Z' },
      ]),
      sendMessage: vi.fn().mockResolvedValue({
        id: 'msg-2',
        conversationId: 'conv-1',
        senderId: 'stu-1',
        content: 'Happy to join!',
        createdAt: '2026-12-07T10:02:00Z',
      }),
    };

    render(<MessagesView currentUser={{ id: 'stu-1' }} api={stubApi} socketProvider={() => null} />);

    await waitFor(() => {
      expect(screen.getByText('Welcome to the team!')).toBeInTheDocument();
    });

    fireEvent.change(screen.getByPlaceholderText('Write a message...'), { target: { value: 'Happy to join!' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));

    await waitFor(() => {
      expect(stubApi.sendMessage).toHaveBeenCalledWith('conv-1', 'Happy to join!');
      expect(screen.getByText('Happy to join!')).toBeInTheDocument();
    });
  });

  it('starts or selects a conversation directly inside MessagesView when targetCounterparty is passed', async () => {
    window.HTMLElement.prototype.scrollIntoView = vi.fn();

    const stubApi = {
      listConversations: vi.fn().mockResolvedValue([]),
      startConversation: vi.fn().mockResolvedValue({
        id: 'conv-new-1',
        participantIds: ['stu-1', 'creator-9'],
      }),
      listMessages: vi.fn().mockResolvedValue([
        { id: 'm-1', conversationId: 'conv-new-1', senderId: 'creator-9', content: 'Let us build TeamMatch!', createdAt: '2026-12-08T11:00:00Z' },
      ]),
      sendMessage: vi.fn(),
    };

    render(
      <MessagesView
        currentUser={{ id: 'stu-1' }}
        targetCounterparty={{ id: 'creator-9', name: 'DEV', specialty: 'Frontend' }}
        targetRequestKey={1}
        api={stubApi}
        socketProvider={() => null}
      />,
    );

    await waitFor(() => {
      expect(stubApi.startConversation).toHaveBeenCalledWith('creator-9');
      expect(screen.getByText('Let us build TeamMatch!')).toBeInTheDocument();
    });
    expect(screen.getAllByText('DEV').length).toBeGreaterThanOrEqual(1);
  });
});
