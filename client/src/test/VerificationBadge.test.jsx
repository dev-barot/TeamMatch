import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { VerificationBadge } from '../components/ui/VerificationBadge.jsx';
import { ExploreView } from '../features/dashboard/ExploreView.jsx';
import { ProjectDetailsModal } from '../features/projects/ProjectDetailsModal.jsx';

describe('VerificationBadge — Campus Trust Display Rules', () => {
  it('renders Campus Verified badge when account is verified with an institutional domain', () => {
    render(<VerificationBadge isCampusVerified isEmailVerified />);
    expect(screen.getByText('Campus Verified')).toBeInTheDocument();
  });

  it('renders nothing publicly for PIN-verified personal emails (no Email Verified label)', () => {
    const { container } = render(<VerificationBadge isCampusVerified={false} isEmailVerified />);
    expect(container.firstChild).toBeNull();
    expect(screen.queryByText(/Email Verified/i)).not.toBeInTheDocument();
  });

  it('renders Unverified only when explicitly enabled for unverified self/admin inspection', () => {
    render(<VerificationBadge isCampusVerified={false} isEmailVerified={false} showUnverified />);
    expect(screen.getByText('Unverified')).toBeInTheDocument();
  });
});

describe('Campus Verified Creator Indicator in Project Views', () => {
  it('shows Campus Verified badge only on projects posted by campus-verified creators', async () => {
    const campusProject = {
      id: 'p-1',
      title: 'Campus Shuttle App',
      description: 'Live bus tracker for DAU students.',
      category: 'Class Project',
      commitmentLevel: 'medium',
      requiredSkills: ['react'],
      positions: [{ specialty: 'Frontend', headcount: 1, filledCount: 0 }],
      creator: { id: 'c-1', name: 'Priya Campus', isEmailVerified: true, isCampusVerified: true },
    };
    const gmailProject = {
      id: 'p-2',
      title: 'Open Hackathon Tool',
      description: 'Rapid hackathon team builder.',
      category: 'Hackathon',
      commitmentLevel: 'low',
      requiredSkills: ['node.js'],
      positions: [{ specialty: 'Backend', headcount: 1, filledCount: 0 }],
      creator: { id: 'c-2', name: 'Rohan Gmail', isEmailVerified: true, isCampusVerified: false },
    };

    render(
      <ExploreView
        currentUser={{ id: 'viewer-1' }}
        onOpenCreateProject={() => {}}
        onSelectProject={() => {}}
        projectService={{ browseProjects: async () => ({ projects: [campusProject, gmailProject] }) }}
        matchingService={{ getMatchedProjects: async () => ({ matches: [] }) }}
      />,
    );

    await waitFor(() => expect(screen.getByText('By Priya Campus')).toBeInTheDocument());
    expect(screen.getByText('By Rohan Gmail')).toBeInTheDocument();
    expect(screen.getAllByText('Campus Verified')).toHaveLength(1);
    expect(screen.queryByText(/Email Verified/i)).not.toBeInTheDocument();
  });

  it('renders creator name and Campus Verified badge inside ProjectDetailsModal', () => {
    const project = {
      id: 'p-1',
      title: 'Campus Shuttle App',
      description: 'Live bus tracker.',
      category: 'Class Project',
      commitmentLevel: 'medium',
      status: 'open',
      creatorId: 'c-1',
      requiredSkills: ['react'],
      positions: [{ specialty: 'Frontend', headcount: 1, filledCount: 0 }],
      createdAt: '2026-12-08T00:00:00Z',
      creator: { id: 'c-1', name: 'Priya Campus', isEmailVerified: true, isCampusVerified: true },
    };

    render(
      <ProjectDetailsModal
        project={project}
        currentUser={{ id: 'viewer-2', isEmailVerified: true }}
        onClose={() => {}}
        onProjectUpdated={() => {}}
        onOpenApply={() => {}}
        onOpenManageApplicants={() => {}}
        onMessageCreator={() => {}}
      />,
    );

    expect(screen.getByText('Priya Campus')).toBeInTheDocument();
    expect(screen.getByText('Campus Verified')).toBeInTheDocument();
    expect(screen.getByText('10–20 hrs/wk (Moderate)')).toBeInTheDocument();
    expect(screen.getByText('1 seat available')).toBeInTheDocument();
  });
});
