import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ExploreView } from '../features/dashboard/ExploreView.jsx';

const sampleProject = {
  id: 'proj-campus-1',
  title: 'Shuttle Tracker',
  description: 'Campus bus telemetry platform.',
  category: 'Class Project',
  commitmentLevel: 'medium',
  requiredSkills: ['react', 'node.js'],
  positions: [{ specialty: 'Frontend', headcount: 1, filledCount: 0 }],
};

const unmatchedProject = {
  id: 'proj-ml-2',
  title: 'Vision Pipeline',
  description: 'Autonomous drone object detection.',
  category: 'Research',
  commitmentLevel: 'high',
  requiredSkills: ['python', 'pytorch'],
  positions: [{ specialty: 'ML', headcount: 1, filledCount: 0 }],
};

describe('ExploreView — Project Discovery and AI Matches', () => {
  it('displays matched projects with totalScore and explainable reason chips when switching to AI matches', async () => {
    const projectService = {
      browseProjects: vi.fn().mockResolvedValue({ projects: [sampleProject, unmatchedProject] }),
    };
    const matchingService = {
      getMatchedProjects: vi.fn().mockResolvedValue({
        matches: [
          {
            project: sampleProject,
            match: {
              totalScore: 50,
              reasons: [
                { rule: 'fillsSkillGap', points: 15, text: 'Fills skill gap: react' },
                { rule: 'specialtyFitsPosition', points: 15, text: 'Fills open Frontend position' },
              ],
            },
          },
        ],
      }),
    };

    render(
      <ExploreView
        currentUser={{ id: 'student-1' }}
        onOpenCreateProject={vi.fn()}
        onSelectProject={vi.fn()}
        projectService={projectService}
        matchingService={matchingService}
      />,
    );

    await waitFor(() => {
      expect(screen.getAllByText('Shuttle Tracker').length).toBeGreaterThan(0);
    });

    fireEvent.click(screen.getByRole('button', { name: /AI matches/i }));

    expect(screen.getByText('50')).toBeInTheDocument();
    expect(screen.getAllByText('Fills skill gap: react').length).toBeGreaterThan(0);
    expect(screen.queryByText('Vision Pipeline')).not.toBeInTheDocument();
  });

  it('shows VIEW action instead of a fake 50 score when an open project has no match score', async () => {
    const projectService = {
      browseProjects: vi.fn().mockResolvedValue({ projects: [unmatchedProject] }),
    };
    const matchingService = {
      getMatchedProjects: vi.fn().mockResolvedValue({ matches: [] }),
    };

    render(
      <ExploreView
        currentUser={{ id: 'student-1' }}
        onOpenCreateProject={vi.fn()}
        onSelectProject={vi.fn()}
        projectService={projectService}
        matchingService={matchingService}
      />,
    );

    await waitFor(() => {
      expect(screen.getByText('Vision Pipeline')).toBeInTheDocument();
    });

    expect(screen.getByText(/VIEW/i)).toBeInTheDocument();
    expect(screen.queryByText('50')).not.toBeInTheDocument();
  });

  it('displays accurate Positions (filled/total), real open seat counts, and 02 / EXPLORE PROJECTS heading', async () => {
    const projectWithTwoSeats = {
      id: 'proj-seats-1',
      title: 'Distributed Cache',
      description: 'In-memory key-value engine.',
      category: 'Class Project',
      commitmentLevel: 'high',
      requiredSkills: ['go'],
      positions: [
        { specialty: 'Backend', headcount: 2, filledCount: 1 },
        { specialty: 'DevOps', headcount: 1, filledCount: 0 },
      ],
    };

    render(
      <ExploreView
        currentUser={{ id: 'student-1' }}
        onOpenCreateProject={vi.fn()}
        onSelectProject={vi.fn()}
        projectService={{ browseProjects: async () => ({ projects: [projectWithTwoSeats] }) }}
        matchingService={{ getMatchedProjects: async () => ({ matches: [] }) }}
      />,
    );

    await waitFor(() => expect(screen.getByText('Distributed Cache')).toBeInTheDocument());
    expect(screen.getByText('02 / EXPLORE PROJECTS')).toBeInTheDocument();
    expect(screen.getByText('Positions (1/3)')).toBeInTheDocument();
    expect(screen.getByText('HIGH • 2 OPEN')).toBeInTheDocument();
  });
});
