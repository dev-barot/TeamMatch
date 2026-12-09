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

    fireEvent.click(screen.getByRole('button', { name: /Smart matches/i }));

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
    expect(screen.getByText('20+h/wk • 2 OPEN')).toBeInTheDocument();

    for (const specialty of ['Frontend', 'Backend', 'ML', 'DevOps', 'UI/UX', 'Other']) {
      expect(screen.getByRole('option', { name: specialty })).toBeInTheDocument();
    }
    expect(screen.getByRole('option', { name: '<10 hrs/wk (Light)' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: '10–20 hrs/wk (Moderate)' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: '20+ hrs/wk (Intensive)' })).toBeInTheDocument();
  });

  it('excludes weak <25 matches from AI matches and Best Match banner while passing full project objects on click', async () => {
    const lowScoreProject = {
      id: 'proj-low-1',
      title: 'Task Board',
      description: 'Project management board.',
      category: 'Class Project',
      commitmentLevel: 'medium',
      requiredSkills: ['kotlin'],
      creatorId: 'creator-2',
      creator: { id: 'creator-2', name: 'Harsh Visaveliya', isCampusVerified: true },
      status: 'open',
      positions: [{ specialty: 'Mobile', headcount: 1, filledCount: 0 }],
    };

    const strongProject = {
      id: 'proj-strong-1',
      title: 'Playtube',
      description: 'Video streaming platform.',
      category: 'Class Project',
      commitmentLevel: 'medium',
      requiredSkills: ['react'],
      creatorId: 'creator-1',
      creator: { id: 'creator-1', name: 'Ayush', isCampusVerified: true },
      status: 'open',
      positions: [{ specialty: 'Frontend', headcount: 1, filledCount: 0 }],
    };

    const onSelectProject = vi.fn();

    const { rerender } = render(
      <ExploreView
        currentUser={{ id: 'student-1' }}
        onOpenCreateProject={vi.fn()}
        onSelectProject={onSelectProject}
        projectService={{ browseProjects: async () => ({ projects: [lowScoreProject] }) }}
        matchingService={{
          getMatchedProjects: async () => ({
            matches: [
              {
                project: lowScoreProject,
                match: { totalScore: 10, reasons: ['Available 10h/week for a medium commitment'] },
              },
            ],
          }),
        }}
      />,
    );

    await waitFor(() => expect(screen.getByText('Task Board')).toBeInTheDocument());
    expect(screen.queryByText(/BEST MATCH FOR YOU/i)).not.toBeInTheDocument();

    // Clicking a card in All projects passes full project object (creator, positions, commitmentLevel)
    screen.getByText('Task Board').click();
    expect(onSelectProject).toHaveBeenCalledTimes(1);
    expect(onSelectProject).toHaveBeenLastCalledWith(
      expect.objectContaining({
        id: 'proj-low-1',
        creatorId: 'creator-2',
        creator: lowScoreProject.creator,
        commitmentLevel: 'medium',
        positions: lowScoreProject.positions,
        requiredSkills: ['kotlin'],
      }),
    );

    // Switching to Smart matches hides the 10-pt match behind MIN_AI_MATCH_SCORE (25)
    screen.getByRole('button', { name: 'Smart matches' }).click();
    await waitFor(() => expect(screen.getByText('No strong smart matches yet')).toBeInTheDocument());
    expect(screen.queryByText('Task Board')).not.toBeInTheDocument();

    // Re-render with both a 65-pt strong match and 10-pt match; Best Match banner shows Playtube and opens full details on click
    rerender(
      <ExploreView
        currentUser={{ id: 'student-2' }}
        onOpenCreateProject={vi.fn()}
        onSelectProject={onSelectProject}
        projectService={{ browseProjects: async () => ({ projects: [strongProject, lowScoreProject] }) }}
        matchingService={{
          getMatchedProjects: async () => ({
            matches: [
              {
                project: strongProject,
                match: { totalScore: 65, reasons: ['Has 1 of 1 required skills (react)'] },
              },
              {
                project: lowScoreProject,
                match: { totalScore: 10, reasons: ['Available 10h/week for a medium commitment'] },
              },
            ],
          }),
        }}
      />,
    );

    await waitFor(() => expect(screen.getByText(/BEST MATCH FOR YOU/i)).toBeInTheDocument());
    expect(screen.getAllByText('Playtube').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText(/Weekly Commitment: 10–20 hrs\/wk \(Moderate\)/i)).toBeInTheDocument();
    expect(screen.queryByText('Task Board')).not.toBeInTheDocument();

    screen.getByText(/BEST MATCH FOR YOU/i).click();
    expect(onSelectProject).toHaveBeenLastCalledWith(
      expect.objectContaining({
        id: 'proj-strong-1',
        creatorId: 'creator-1',
        creator: strongProject.creator,
        positions: strongProject.positions,
        commitmentLevel: 'medium',
      }),
    );
  });

  it('uses CSS subgrid tracks dynamically, omits static metadata, hides card +points in All projects, and shows all summing points in AI matches', async () => {
    const longMatchedProject = {
      id: 'proj-align-1',
      title: 'Playtube',
      description: 'A long multi-line description explaining AI-powered video search, authentication, and live subscriptions.',
      category: 'Class Project',
      commitmentLevel: 'medium',
      requiredSkills: ['react', 'angular'],
      creator: { id: 'c1', name: 'Ayush', isCampusVerified: true },
      positions: [{ specialty: 'Frontend', headcount: 1, filledCount: 0 }],
    };

    const shortPlainProject = {
      id: 'proj-align-2',
      title: 'Task Board',
      description: 'Short.',
      category: 'Class Project',
      commitmentLevel: 'medium',
      requiredSkills: ['kotlin'],
      positions: [{ specialty: 'Backend', headcount: 1, filledCount: 0 }],
    };

    render(
      <ExploreView
        currentUser={{ id: 'student-1' }}
        onOpenCreateProject={vi.fn()}
        onSelectProject={vi.fn()}
        projectService={{ browseProjects: async () => ({ projects: [longMatchedProject, shortPlainProject] }) }}
        matchingService={{
          getMatchedProjects: async () => ({
            matches: [
              {
                project: longMatchedProject,
                match: {
                  totalScore: 65,
                  reasons: [
                    { points: 25, text: 'Has 1 of 2 required skills (react)' },
                    { points: 15, text: 'Fills skill gap: react' },
                    { points: 15, text: 'Fills open Frontend position' },
                    { points: 10, text: 'Available 10h/week for a medium commitment' },
                  ],
                },
              },
            ],
          }),
        }}
      />,
    );

    await waitFor(() => expect(screen.getByTestId('project-card-proj-align-1')).toBeInTheDocument());

    // Static Semester and Campus / Remote metadata are removed
    expect(screen.queryByText('Semester')).not.toBeInTheDocument();
    expect(screen.queryByText(/Campus \/ Remote/i)).not.toBeInTheDocument();

    const card1 = screen.getByTestId('project-card-proj-align-1');
    const card2 = screen.getByTestId('project-card-proj-align-2');

    // All projects tab keeps subgrid rows aligned and hides per-card +points reason chips
    expect(card1.style.display).toBe('grid');
    expect(card1.style.gridTemplateRows).toBe('subgrid');
    expect(card1.style.gridRow).toBe('span 7');
    expect(card2.style.gridTemplateRows).toBe('subgrid');
    expect(card2.style.gridRow).toBe('span 7');

    const getCardRows = (el) => Array.from(el.querySelectorAll('[data-card-row]')).map((n) => n.getAttribute('data-card-row'));
    const allTabRows = ['badge', 'title', 'creator', 'description', 'positions', 'skills', 'footer'];
    expect(getCardRows(card1)).toEqual(allTabRows);
    expect(getCardRows(card2)).toEqual(allTabRows);
    expect(card1.querySelector('[data-card-row="reasons"]')).toBeNull();

    // Switching to Smart matches displays ALL contributing reasons adding up to 65 (25 + 15 + 15 + 10)
    fireEvent.click(screen.getByRole('button', { name: 'Smart matches' }));

    await waitFor(() => expect(screen.getByTestId('project-card-proj-align-1').querySelector('[data-card-row="reasons"]')).toBeInTheDocument());
    const aiCard1 = screen.getByTestId('project-card-proj-align-1');
    expect(aiCard1.style.gridRow).toBe('span 8');
    expect(getCardRows(aiCard1)).toEqual(['badge', 'title', 'creator', 'description', 'positions', 'skills', 'reasons', 'footer']);

    const reasonsRow = aiCard1.querySelector('[data-card-row="reasons"]');
    expect(reasonsRow).toHaveTextContent('+25');
    expect(reasonsRow).toHaveTextContent('+15');
    expect(reasonsRow).toHaveTextContent('Fills open Frontend position');
    expect(reasonsRow).toHaveTextContent('+10');
    expect(reasonsRow).toHaveTextContent('Available 10h/week for a medium commitment');
  });

  it('excludes projects created by the signed-in user from Explore All projects', async () => {
    const ownProject = {
      id: 'proj-own-1',
      title: 'Team Match — Explainable AI Team Formation',
      description: 'Campus team formation platform.',
      category: 'Open Source',
      commitmentLevel: 'medium',
      creatorId: 'dev-1',
      creator: { id: 'dev-1', name: 'DEV' },
      requiredSkills: ['node.js'],
      positions: [{ specialty: 'Backend', headcount: 1, filledCount: 0 }],
    };

    const otherProject = {
      id: 'proj-other-1',
      title: 'Playtube',
      description: 'Video streaming platform.',
      category: 'Class Project',
      commitmentLevel: 'medium',
      creatorId: 'ayush-1',
      creator: { id: 'ayush-1', name: 'Ayush' },
      requiredSkills: ['react'],
      positions: [{ specialty: 'Frontend', headcount: 1, filledCount: 0 }],
    };

    render(
      <ExploreView
        currentUser={{ id: 'dev-1' }}
        onOpenCreateProject={vi.fn()}
        onSelectProject={vi.fn()}
        projectService={{ browseProjects: async () => ({ projects: [ownProject, otherProject] }) }}
        matchingService={{ getMatchedProjects: async () => ({ matches: [] }) }}
      />,
    );

    await waitFor(() => expect(screen.getByText('Playtube')).toBeInTheDocument());
    expect(screen.queryByText('Team Match — Explainable AI Team Formation')).not.toBeInTheDocument();
  });

  it('does not loop infinitely when AI matches returns empty list', async () => {
    const getMatchedProjects = vi.fn().mockResolvedValue({ matches: [] });
    const browseProjects = vi.fn().mockResolvedValue({ projects: [] });

    render(
      <ExploreView
        currentUser={{ id: 'student-1' }}
        targetTabMode="ai_matches"
        targetTabKey="k1"
        onOpenCreateProject={vi.fn()}
        onSelectProject={vi.fn()}
        projectService={{ browseProjects }}
        matchingService={{ getMatchedProjects }}
      />,
    );

    await waitFor(() => {
      expect(screen.queryByText('Computing smart match recommendations...')).not.toBeInTheDocument();
    });
    expect(getMatchedProjects).toHaveBeenCalledTimes(1);
  });

  it('paginates Explore projects with default 10 per page and 5 / 10 / 15 selector', async () => {
    const manyProjects = Array.from({ length: 12 }, (_, idx) => ({
      id: `proj-p-${idx + 1}`,
      title: `Explore Project ${idx + 1}`,
      description: 'Campus project.',
      category: 'Class Project',
      commitmentLevel: 'medium',
      creatorId: 'other-1',
      requiredSkills: ['react'],
      positions: [{ specialty: 'Frontend', headcount: 1, filledCount: 0 }],
    }));

    render(
      <ExploreView
        currentUser={{ id: 'student-1' }}
        onOpenCreateProject={vi.fn()}
        onSelectProject={vi.fn()}
        projectService={{ browseProjects: async () => ({ projects: manyProjects }) }}
        matchingService={{ getMatchedProjects: async () => ({ matches: [] }) }}
      />,
    );

    await waitFor(() => expect(screen.getByText('Explore Project 1')).toBeInTheDocument());
    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument();
    expect(screen.queryByText('Explore Project 11')).not.toBeInTheDocument();

    const select = screen.getByLabelText('Records per page');
    expect(select.value).toBe('10');

    fireEvent.change(select, { target: { value: '5' } });
    expect(screen.getByText('Page 1 of 3')).toBeInTheDocument();
    expect(screen.queryByText('Explore Project 6')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Page 2 of 3')).toBeInTheDocument();
    expect(screen.getByText('Explore Project 6')).toBeInTheDocument();

    fireEvent.change(select, { target: { value: '15' } });
    expect(screen.getByText('Page 1 of 1')).toBeInTheDocument();
    expect(screen.getByText('Explore Project 12')).toBeInTheDocument();
  });

  it('resets pagination to page 1 when search filter changes', async () => {
    const manyProjects = Array.from({ length: 15 }, (_, idx) => ({
      id: `proj-r-${idx + 1}`,
      title: `Filterable Project ${idx + 1}`,
      description: 'Campus project.',
      category: 'Class Project',
      commitmentLevel: 'medium',
      creatorId: 'other-1',
      requiredSkills: ['react'],
      positions: [{ specialty: 'Frontend', headcount: 1, filledCount: 0 }],
    }));

    render(
      <ExploreView
        currentUser={{ id: 'student-1' }}
        onOpenCreateProject={vi.fn()}
        onSelectProject={vi.fn()}
        projectService={{ browseProjects: async () => ({ projects: manyProjects }) }}
        matchingService={{ getMatchedProjects: async () => ({ matches: [] }) }}
      />,
    );

    await waitFor(() => expect(screen.getByText('Filterable Project 1')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Page 2 of 2')).toBeInTheDocument();

    const searchInput = screen.getByPlaceholderText(/Search projects/i);
    fireEvent.change(searchInput, { target: { value: 'Filterable Project 1' } });

    await waitFor(() => expect(screen.getByText('Page 1 of 1')).toBeInTheDocument());
    expect(screen.getByText('Filterable Project 1')).toBeInTheDocument();
  });

  it('displays campus domain restriction badge when project has allowedDomain', async () => {
    const restrictedProject = {
      ...sampleProject,
      id: 'proj-dau-1',
      title: 'DAU Class Systems',
      category: 'Class Project',
      allowedDomain: 'dau.ac.in',
    };

    render(
      <ExploreView
        currentUser={{ id: 'student-1', email: 'me@dau.ac.in' }}
        onOpenCreateProject={vi.fn()}
        onSelectProject={vi.fn()}
        projectService={{ browseProjects: async () => ({ projects: [restrictedProject] }) }}
        matchingService={{ getMatchedProjects: async () => ({ matches: [] }) }}
      />,
    );

    await waitFor(() => expect(screen.getByText('DAU Class Systems')).toBeInTheDocument());
    expect(screen.getByText('@dau.ac.in only')).toBeInTheDocument();
  });
});
