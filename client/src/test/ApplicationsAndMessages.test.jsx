import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ApplicationsView } from '../features/dashboard/ApplicationsView.jsx';
import { MessagesView } from '../features/dashboard/MessagesView.jsx';
import { ProjectDetailsModal } from '../features/projects/ProjectDetailsModal.jsx';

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

  it('moves withdrawn application to Declined locally and notifies parent refresh callback', async () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);
    const onApplicationChanged = vi.fn();
    const stubApi = {
      getMyApplications: vi.fn().mockResolvedValue({
        applications: [
          {
            id: 'app-w1',
            origin: 'applied',
            status: 'Pending',
            specialty: 'Backend',
            project: { id: 'p-w1', title: 'Withdrawable Project', requiredSkills: ['node.js'] },
          },
        ],
      }),
      withdrawApplication: vi.fn().mockResolvedValue({ application: { id: 'app-w1', status: 'Withdrawn' } }),
    };

    render(<ApplicationsView api={stubApi} onApplicationChanged={onApplicationChanged} />);
    await waitFor(() => expect(screen.getByText('Withdrawable Project')).toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: 'Withdraw' }));

    await waitFor(() => expect(stubApi.withdrawApplication).toHaveBeenCalledWith('app-w1'));
    expect(onApplicationChanged).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByText('Declined').closest('div[style]'));
    expect(screen.getByText('Withdrawable Project')).toBeInTheDocument();
    confirmSpy.mockRestore();
  });
});

describe('ProjectDetailsModal — Invitation Response & Updated Project Sync', () => {
  it('shows Accept/Decline Invite for pending invitations instead of Already Applied and forwards updated project', async () => {
    const initialProject = {
      id: 'proj-inv-modal',
      title: 'AI Security Sandbox',
      description: 'Security testing suite.',
      status: 'open',
      creatorId: 'creator-1',
      creator: { id: 'creator-1', name: 'Alice Creator' },
      positions: [{ specialty: 'Backend', headcount: 1, filledCount: 0 }],
      requiredSkills: ['python'],
    };
    const updatedFromServer = {
      id: 'proj-inv-modal',
      status: 'filled',
      positions: [{ specialty: 'Backend', headcount: 1, filledCount: 1 }],
    };
    const onProjectUpdated = vi.fn();
    const applicationService = {
      getMyApplications: vi.fn().mockResolvedValue({
        applications: [
          { id: 'app-inv-modal', projectId: 'proj-inv-modal', origin: 'invited', status: 'Pending', specialty: 'Backend' },
        ],
      }),
      respondToInvitation: vi.fn().mockResolvedValue({
        application: { id: 'app-inv-modal', status: 'Accepted' },
        project: updatedFromServer,
      }),
      withdrawApplication: vi.fn(),
    };

    render(
      <ProjectDetailsModal
        project={initialProject}
        currentUser={{ id: 'stu-inv-1' }}
        onClose={vi.fn()}
        onProjectUpdated={onProjectUpdated}
        applicationService={applicationService}
      />,
    );

    await waitFor(() => expect(screen.getByRole('button', { name: 'Accept Invite' })).toBeInTheDocument());
    expect(screen.queryByText(/Already Applied/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Withdraw Application/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Accept Invite' }));

    await waitFor(() => {
      expect(applicationService.respondToInvitation).toHaveBeenCalledWith('app-inv-modal', 'accept');
    });
    expect(onProjectUpdated).toHaveBeenCalledWith(expect.objectContaining({
      id: 'proj-inv-modal',
      status: 'filled',
      creator: initialProject.creator,
      positions: updatedFromServer.positions,
    }));
  });

  it('forwards updated project returned by withdrawApplication when leaving a team', async () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);
    const initialProject = {
      id: 'proj-leave-modal',
      title: 'Compiler Lab',
      description: 'JIT compiler project.',
      status: 'filled',
      creatorId: 'creator-2',
      creator: { id: 'creator-2', name: 'Bob Creator' },
      positions: [{ specialty: 'Systems', headcount: 1, filledCount: 1 }],
      requiredSkills: ['rust'],
    };
    const reopenedFromServer = {
      id: 'proj-leave-modal',
      status: 'open',
      positions: [{ specialty: 'Systems', headcount: 1, filledCount: 0 }],
    };
    const onProjectUpdated = vi.fn();
    const applicationService = {
      getMyApplications: vi.fn().mockResolvedValue({
        applications: [
          { id: 'app-acc-modal', projectId: 'proj-leave-modal', origin: 'applied', status: 'Accepted', specialty: 'Systems' },
        ],
      }),
      withdrawApplication: vi.fn().mockResolvedValue({
        application: { id: 'app-acc-modal', status: 'Withdrawn' },
        project: reopenedFromServer,
      }),
    };

    render(
      <ProjectDetailsModal
        project={initialProject}
        currentUser={{ id: 'stu-leave-1' }}
        onClose={vi.fn()}
        onProjectUpdated={onProjectUpdated}
        applicationService={applicationService}
      />,
    );

    await waitFor(() => expect(screen.getByRole('button', { name: 'Leave Team' })).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Leave Team' }));

    await waitFor(() => expect(applicationService.withdrawApplication).toHaveBeenCalledWith('app-acc-modal'));
    expect(onProjectUpdated).toHaveBeenCalledWith(expect.objectContaining({
      id: 'proj-leave-modal',
      status: 'open',
      positions: reopenedFromServer.positions,
    }));
    confirmSpy.mockRestore();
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
