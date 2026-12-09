import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { computeAdminMetrics } from '../features/admin/tabs/adminMetrics.js';
import { AdminDashboard } from '../features/admin/AdminDashboard.jsx';

describe('computeAdminMetrics — Governance Telemetry Calculations', () => {
  it.each([
    [0, 100],
    [2, 80],
    [3, 70],
    [5, 70],
  ])('caps systemHealth deduction at 30 points for %i pending reports -> %i%%', (pendingCount, expectedHealth) => {
    const accounts = [{ id: 'a1', isActive: true, isEmailVerified: true, accountType: 'student' }];
    const reports = Array.from({ length: pendingCount }, (_, idx) => ({ id: `r-${idx}`, status: 'pending' }));

    const result = computeAdminMetrics({ accounts, projects: [], reports });

    expect(result.systemHealth).toBe(expectedHealth);
    expect(result.pendingReports).toBe(pendingCount);
  });

  it('aggregates demanded skills from student profiles when projects list is empty', () => {
    const accounts = [
      { id: 's1', isActive: true, accountType: 'student', profile: { skills: ['React', 'Node.js'] } },
      { id: 's2', isActive: true, accountType: 'student', profile: { skills: ['React'] } },
    ];

    const result = computeAdminMetrics({ accounts, projects: [], reports: [] });

    expect(result.topSkills[0]).toEqual({ skill: 'React', count: 2 });
    expect(result.topSkills[1]).toEqual({ skill: 'Node.js', count: 1 });
  });
});

describe('AdminDashboard — Governance Workflows', () => {
  function buildServices({ accounts = [], projects = [], reports = [] } = {}) {
    const calls = { closed: [], deactivated: [], reviewed: [] };
    return {
      calls,
      adminService: {
        listAccounts: async () => ({ accounts }),
        listReports: async () => ({ reports }),
        verifyAccount: async () => ({}),
        deactivateAccount: async (id) => { calls.deactivated.push(id); },
        activateAccount: async () => ({}),
        adminCloseProject: async (id) => { calls.closed.push(id); },
        markReportReviewed: async (id) => { calls.reviewed.push(id); },
      },
      projectService: {
        browseProjects: async () => ({ projects }),
      },
    };
  }

  it('force closes an open project from Projects tab via ForceCloseProjectModal', async () => {
    const { calls, adminService, projectService } = buildServices({
      projects: [
        { id: 'proj-1', title: 'Campus Drone Lab', category: 'Research', status: 'open', requiredSkills: ['Python'] },
      ],
    });

    render(
      <AdminDashboard
        currentUser={{ id: 'adm-1', name: 'Platform Admin', accountType: 'admin' }}
        onLogout={() => {}}
        adminService={adminService}
        projectService={projectService}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Projects' }));
    await screen.findByText('Campus Drone Lab');

    fireEvent.click(screen.getByRole('button', { name: 'Force Close Project' }));
    fireEvent.click(screen.getByRole('button', { name: 'Terminate Project' }));

    await waitFor(() => expect(calls.closed).toEqual(['proj-1']));
    expect(screen.getByText('closed')).toBeInTheDocument();
  });

  it('deactivates an active student account from Accounts tab when confirmed', async () => {
    const { calls, adminService, projectService } = buildServices({
      accounts: [
        { id: 'stu-1', name: 'Rohan Patel', email: 'rohan@dau.ac.in', accountType: 'student', isActive: true, isEmailVerified: true },
      ],
    });

    render(
      <AdminDashboard
        currentUser={{ id: 'adm-1', name: 'Platform Admin', accountType: 'admin' }}
        onLogout={() => {}}
        adminService={adminService}
        projectService={projectService}
        confirmFn={() => true}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Accounts' }));
    await screen.findByText('Rohan Patel');

    fireEvent.click(screen.getByRole('button', { name: 'Deactivate' }));

    await waitFor(() => expect(calls.deactivated).toEqual(['stu-1']));
    expect(screen.getByRole('button', { name: 'Reactivate' })).toBeInTheDocument();
  });

  it('marks a pending safety report as reviewed from Reports tab', async () => {
    const { calls, adminService, projectService } = buildServices({
      reports: [
        { id: 'rep-001', status: 'pending', targetType: 'conversation', targetId: 'conv-1', reason: 'Spam messages', createdAt: '2026-12-07T10:00:00Z' },
      ],
    });

    render(
      <AdminDashboard
        currentUser={{ id: 'adm-1', name: 'Platform Admin', accountType: 'admin' }}
        onLogout={() => {}}
        adminService={adminService}
        projectService={projectService}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Reports' }));
    await screen.findByText(/Spam messages/i);

    fireEvent.click(screen.getByRole('button', { name: /Mark Reviewed/i }));

    await waitFor(() => expect(calls.reviewed).toEqual(['rep-001']));
    expect(screen.getByText('REVIEWED')).toBeInTheDocument();
  });

  it('paginates admin tabs with default 10 records and supports 5 / 10 / 15 page sizes', async () => {
    const manyAccounts = Array.from({ length: 12 }, (_, idx) => ({
      id: `stu-${idx + 1}`,
      name: `Student ${idx + 1}`,
      email: `s${idx + 1}@teammatch.edu`,
      accountType: 'student',
      isActive: true,
      isEmailVerified: true,
      specialty: 'Backend',
    }));
    const { adminService, projectService } = buildServices({ accounts: manyAccounts });

    render(
      <AdminDashboard
        currentUser={{ id: 'adm-1', name: 'Platform Admin', accountType: 'admin' }}
        onLogout={() => {}}
        adminService={adminService}
        projectService={projectService}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Accounts' }));
    await screen.findByText('Student 1');

    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument();
    expect(screen.queryByText('Student 11')).not.toBeInTheDocument();

    const select = screen.getByLabelText('Records per page');
    expect(select.value).toBe('10');

    fireEvent.change(select, { target: { value: '5' } });
    expect(screen.getByText('Page 1 of 3')).toBeInTheDocument();
    expect(screen.queryByText('Student 6')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Page 2 of 3')).toBeInTheDocument();
    expect(screen.getByText('Student 6')).toBeInTheDocument();

    fireEvent.change(select, { target: { value: '15' } });
    expect(screen.getByText('Page 1 of 1')).toBeInTheDocument();
    expect(screen.getByText('Student 12')).toBeInTheDocument();
  });

  it('filters outside-user adoption metrics by @dau.ac.in and public email toggles on the Evidence tab', async () => {
    const { adminService, projectService } = buildServices();
    adminService.getEvidence = vi.fn().mockResolvedValue({
      evidence: {
        exclusions: {
          teamEmails: ['202512069@dau.ac.in'],
          adminExcludedCount: 1,
          seedExcludedCount: 500,
          teamExcludedCount: 4,
        },
        users: [
          { id: 'u1', name: 'Campus Peer', emailDomain: 'dau.ac.in', originBucket: 'same_campus', isEmailVerified: true, specialty: 'Backend', projectCount: 1, applicationCount: 1 },
          { id: 'u2', name: 'Gmail Outsider', emailDomain: 'gmail.com', originBucket: 'public_email', isEmailVerified: true, specialty: 'Frontend', projectCount: 0, applicationCount: 2 },
          { id: 'u3', name: 'IITB Student', emailDomain: 'iitb.ac.in', originBucket: 'external_institutional', isEmailVerified: true, specialty: 'ML', projectCount: 1, applicationCount: 1 },
        ],
        projects: [
          { id: 'p1', title: 'Campus App', creatorBucket: 'same_campus' },
          { id: 'p2', title: 'External ML Lab', creatorBucket: 'external_institutional' },
        ],
        feedback: [
          { id: 'f1', rating: 5, category: 'Matching Quality', comment: 'Loved the explainable match points.', studentName: 'IITB Student', originBucket: 'external_institutional', emailDomain: 'iitb.ac.in' },
        ],
      },
    });

    render(
      <AdminDashboard
        currentUser={{ id: 'adm-1', name: 'Platform Admin', accountType: 'admin' }}
        onLogout={() => {}}
        adminService={adminService}
        projectService={projectService}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Evidence' }));
    await screen.findByText('Outside-User Adoption & Feedback Evidence');

    expect(screen.getByText('IITB Student')).toBeInTheDocument();
    expect(screen.getByText('Campus Peer')).toBeInTheDocument();
    expect(screen.getByText('Gmail Outsider')).toBeInTheDocument();
    expect(screen.getByText(/dau\.ac\.in · Backend · 1 project · 1 application/i)).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText(/Exclude @dau\.ac\.in/i));
    expect(screen.queryByText('Campus Peer')).not.toBeInTheDocument();
    expect(screen.getByText('Gmail Outsider')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText(/Exclude public email domains/i));
    expect(screen.queryByText('Gmail Outsider')).not.toBeInTheDocument();
    expect(screen.getByText('IITB Student')).toBeInTheDocument();
  });
});
