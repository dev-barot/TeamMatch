import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { MyProjectsView } from '../features/dashboard/MyProjectsView.jsx';

describe('MyProjectsView — Creator & Joined Teams Workspace', () => {
  it('lists created projects and opens applicant review for the chosen project', async () => {
    const createdProject = {
      id: 'proj-1',
      title: 'Campus Mobility',
      description: 'Live bus telemetry.',
      category: 'Class Project',
      status: 'open',
      commitmentLevel: 'medium',
      requiredSkills: ['react', 'node.js'],
      positions: [{ specialty: 'Frontend', headcount: 2, filledCount: 1 }],
    };
    const onOpenManageApplicants = vi.fn();

    render(
      <MyProjectsView
        currentUser={{ id: 'creator-1' }}
        onOpenCreateProject={vi.fn()}
        onSelectProject={vi.fn()}
        onOpenManageApplicants={onOpenManageApplicants}
        onNavigateTab={vi.fn()}
        projectService={{ getMyCreatedProjects: vi.fn().mockResolvedValue({ projects: [createdProject] }) }}
        applicationService={{ getMyApplications: vi.fn().mockResolvedValue({ applications: [] }) }}
      />,
    );

    await waitFor(() => {
      expect(screen.getByText('Campus Mobility')).toBeInTheDocument();
    });
    expect(screen.getByText(/Team Roster \(1\/2 filled\)/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Review Applicants/i }));
    expect(onOpenManageApplicants).toHaveBeenCalledWith(createdProject);
  });

  it('displays only accepted teams under Teams I\'ve Joined', async () => {
    const joinedApp = {
      id: 'app-1',
      status: 'accepted',
      specialty: 'Frontend',
      project: { id: 'p-1', title: 'Accepted Robotics Team', description: 'Team robot project', category: 'Research' },
    };
    const pendingApp = {
      id: 'app-2',
      status: 'pending',
      specialty: 'Backend',
      project: { id: 'p-2', title: 'Pending Fintech Team', description: 'Not joined yet', category: 'Startup' },
    };

    render(
      <MyProjectsView
        currentUser={{ id: 'student-1' }}
        onOpenCreateProject={vi.fn()}
        onSelectProject={vi.fn()}
        onOpenManageApplicants={vi.fn()}
        onNavigateTab={vi.fn()}
        projectService={{ getMyCreatedProjects: vi.fn().mockResolvedValue({ projects: [] }) }}
        applicationService={{ getMyApplications: vi.fn().mockResolvedValue({ applications: [joinedApp, pendingApp] }) }}
      />,
    );

    await waitFor(() => {
      expect(screen.getByText(/Teams I've Joined/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText(/Teams I've Joined/i).closest('button'));

    expect(screen.getByText('Accepted Robotics Team')).toBeInTheDocument();
    expect(screen.getByText('Frontend')).toBeInTheDocument();
    expect(screen.queryByText('Pending Fintech Team')).not.toBeInTheDocument();
  });
});
