import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { OverviewView } from '../features/dashboard/OverviewView.jsx';
import { ExploreView } from '../features/dashboard/ExploreView.jsx';
import { ManageApplicantsModal } from '../features/applications/ManageApplicantsModal.jsx';

describe('OverviewView — Matches, Compact Activity, See All & View All', () => {
  it('shows only top 2 qualified matches, keeps Activity unstretched, routes See all to AI matches, and opens All Activity on View all', async () => {
    const onNavigateTab = vi.fn();
    const matchingService = {
      getMatchedProjects: vi.fn().mockResolvedValue({
        matches: [
          { project: { id: 'p1', title: 'Team Match', requiredSkills: ['node.js'] }, match: { totalScore: 80, reasons: [{ text: 'Has 5 of 5 skills' }] } },
          { project: { id: 'p2', title: 'Playtube', requiredSkills: ['react'] }, match: { totalScore: 65, reasons: [{ text: 'Fills gap' }] } },
          { project: { id: 'p3', title: 'NextUp', requiredSkills: ['ts'] }, match: { totalScore: 43, reasons: [{ text: 'Has 1 skill' }] } },
          { project: { id: 'p4', title: 'Task Board', requiredSkills: ['kotlin'] }, match: { totalScore: 10, reasons: [{ text: 'Available 10h' }] } },
        ],
      }),
    };
    const applicationService = {
      getMyApplications: vi.fn().mockResolvedValue({
        applications: [
          { id: 'app-1', origin: 'applied', initiatedBy: 'student', status: 'pending', project: { id: 'p9', title: 'Campus Bus' } },
        ],
      }),
    };
    const messagingService = { listConversations: vi.fn().mockResolvedValue([]) };
    const projectService = { browseProjects: vi.fn().mockResolvedValue({ projects: [] }) };

    render(
      <OverviewView
        currentUser={{ id: 'u1', name: 'Kunal Prajapat' }}
        onOpenCreateProject={vi.fn()}
        onNavigateTab={onNavigateTab}
        onOpenProfile={vi.fn()}
        onOpenManageProjects={vi.fn()}
        onSelectProject={vi.fn()}
        matchingService={matchingService}
        applicationService={applicationService}
        messagingService={messagingService}
        projectService={projectService}
      />,
    );

    await waitFor(() => expect(screen.getByText('Team Match')).toBeInTheDocument());
    expect(screen.getByText('Playtube')).toBeInTheDocument();
    expect(screen.queryByText('NextUp')).not.toBeInTheDocument();
    expect(screen.queryByText('Task Board')).not.toBeInTheDocument();

    const timeline = screen.getByTestId('overview-activity-timeline');
    expect(timeline.style.justifyContent).not.toBe('space-between');

    fireEvent.click(screen.getByRole('button', { name: /See all/i }));
    expect(onNavigateTab).toHaveBeenCalledWith('explore', { tabMode: 'ai_matches' });

    fireEvent.click(screen.getByRole('button', { name: /View all/i }));
    expect(screen.getByText('All Activity')).toBeInTheDocument();
    expect(screen.getByText(/New 43-point match: NextUp/i)).toBeInTheDocument();
  });
});

describe('ExploreView — Direct AI Matches Navigation', () => {
  it('activates AI matches tab when targetTabMode is ai_matches', async () => {
    render(
      <ExploreView
        currentUser={{ id: 'u1' }}
        onOpenCreateProject={vi.fn()}
        onSelectProject={vi.fn()}
        targetTabMode="ai_matches"
        targetTabKey={1}
        projectService={{ browseProjects: async () => ({ projects: [] }) }}
        matchingService={{ getMatchedProjects: async () => ({ matches: [] }) }}
      />,
    );

    await waitFor(() => expect(screen.getByText('No strong AI matches yet')).toBeInTheDocument());
  });
});

describe('ManageApplicantsModal — Flexible Cross-Specialty Invites', () => {
  it('warns on specialty mismatch and invites candidate into an available open project position', async () => {
    const project = {
      id: 'proj-tm',
      title: 'Team Match',
      positions: [{ specialty: 'Backend', headcount: 2, filledCount: 1, remaining: 1 }],
    };

    const applicationService = {
      getProjectApplications: vi.fn().mockResolvedValue({
        applications: [
          {
            id: 'app-jay',
            studentId: 'jay-1',
            specialty: 'Backend',
            status: 'Accepted',
            notes: 'I am the Best',
            applicant: {
              id: 'jay-1',
              name: 'Jay Barot',
              isCampusVerified: true,
              bio: 'MSc IT backend developer focusing on Node.js and FastAPI.',
              skills: ['node.js', 'fastapi'],
            },
          },
        ],
      }),
      inviteStudent: vi.fn().mockResolvedValue({ application: { id: 'inv-1' } }),
    };

    const matchingService = {
      getMatchedCandidates: vi.fn().mockResolvedValue({
        candidates: [
          {
            student: {
              id: 'kunal-1',
              name: 'Kunal Prajapat',
              isCampusVerified: true,
              profile: {
                specialty: 'ML',
                weeklyAvailability: 10,
                skills: ['Node.js', 'Python'],
                bio: 'ML student experienced with Node and Python APIs.',
              },
            },
            match: { totalScore: 53, reasons: [{ points: 33, text: 'Has 4 of 6 skills' }] },
          },
        ],
      }),
    };

    render(
      <ManageApplicantsModal
        project={project}
        onClose={vi.fn()}
        onApplicantDecided={vi.fn()}
        applicationService={applicationService}
        matchingService={matchingService}
      />,
    );

    await waitFor(() => expect(screen.getByText('Jay Barot')).toBeInTheDocument());
    expect(screen.getByText('MSc IT backend developer focusing on Node.js and FastAPI.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /AI Recommendations/i }));

    await waitFor(() => expect(screen.getByText('Kunal Prajapat')).toBeInTheDocument());
    expect(screen.getByText('ML student experienced with Node and Python APIs.')).toBeInTheDocument();
    expect(screen.getByRole('note')).toHaveTextContent(/specialty is ML.*inviting for open Backend position/i);

    fireEvent.click(screen.getByRole('button', { name: /Invite to Team/i }));

    await waitFor(() => {
      expect(applicationService.inviteStudent).toHaveBeenCalledWith(
        'proj-tm',
        'kunal-1',
        'Backend',
        expect.any(String),
      );
    });
    expect(screen.getByText(/Invitation sent for open Backend position!/i)).toBeInTheDocument();
  });

  it('excludes pending invitations from Reject Remaining Pending and updates openPositions live after accepting', async () => {
    const project = {
      id: 'proj-cap',
      title: 'Capacity Sync App',
      positions: [{ specialty: 'Backend', headcount: 1, filledCount: 0, remaining: 1 }],
    };

    const applicationsList = [
      {
        id: 'app-student-1',
        studentId: 'stu-1',
        specialty: 'Backend',
        origin: 'applied',
        status: 'Pending',
        applicant: { id: 'stu-1', name: 'Alice Applied', isCampusVerified: true, skills: ['node.js'] },
      },
      {
        id: 'app-student-2',
        studentId: 'stu-2',
        specialty: 'Backend',
        origin: 'applied',
        status: 'Pending',
        applicant: { id: 'stu-2', name: 'Bob Applied', isCampusVerified: true, skills: ['node.js'] },
      },
      {
        id: 'app-invited-3',
        studentId: 'stu-3',
        specialty: 'Backend',
        origin: 'invited',
        status: 'Pending',
        applicant: { id: 'stu-3', name: 'Cara Invited', isCampusVerified: true, skills: ['node.js'] },
      },
    ];

    const applicationService = {
      getProjectApplications: vi.fn().mockImplementation(async () => ({
        applications: applicationsList.map((a) => ({ ...a })),
      })),
      decideApplication: vi.fn().mockImplementation(async (appId, decision) => {
        const target = applicationsList.find((a) => a.id === appId);
        if (target) {
          target.status = decision === 'accept' ? 'Accepted' : 'Rejected';
        }
        return { application: target };
      }),
    };

    const matchingService = {
      getMatchedCandidates: vi.fn().mockResolvedValue({
        candidates: [
          {
            student: {
              id: 'cand-9',
              name: 'Dana Candidate',
              isCampusVerified: true,
              profile: { specialty: 'Backend', weeklyAvailability: 15, skills: ['node.js'] },
            },
            match: { totalScore: 70, reasons: [{ points: 40, text: 'Has Backend skills' }] },
          },
        ],
      }),
    };

    render(
      <ManageApplicantsModal
        project={project}
        onClose={vi.fn()}
        onApplicantDecided={vi.fn()}
        applicationService={applicationService}
        matchingService={matchingService}
      />,
    );

    await waitFor(() => expect(screen.getByText('Alice Applied')).toBeInTheDocument());
    expect(screen.getByText('Awaiting Invite Response')).toBeInTheDocument();

    // Accept Alice -> fills Backend (1/1)
    const acceptButtons = screen.getAllByRole('button', { name: 'Accept Member' });
    fireEvent.click(acceptButtons[0]);

    await waitFor(() => expect(applicationService.decideApplication).toHaveBeenCalledWith('app-student-1', 'accept'));

    // Only Bob (origin: 'applied') counts for Reject Remaining Pending; Cara (invited) is excluded
    const rejectRemainingBtn = await screen.findByRole('button', { name: /Reject Remaining Pending \(1\)/i });
    fireEvent.click(rejectRemainingBtn);

    await waitFor(() => {
      expect(applicationService.decideApplication).toHaveBeenCalledWith('app-student-2', 'reject', 'position_filled');
    });
    expect(applicationService.decideApplication).not.toHaveBeenCalledWith('app-invited-3', 'reject', 'position_filled');

    // Switching to AI Recommendations sees live filled state -> Invite disabled as Project Full
    fireEvent.click(screen.getByRole('button', { name: /AI Recommendations/i }));
    await waitFor(() => expect(screen.getByText('Dana Candidate')).toBeInTheDocument());
    expect(screen.getByRole('button', { name: 'Project Full' })).toBeDisabled();
  });
});
