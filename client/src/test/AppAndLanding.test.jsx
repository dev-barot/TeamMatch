import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import { LandingPage } from '../features/landing/LandingPage.jsx';
import { App } from '../App.jsx';

describe('LandingPage — Public Showcase Navigation', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '#intro');
  });

  it('switches active slide tab and URL hash across Intro, How It Works, and About', () => {
    render(<LandingPage onOpenAuth={() => {}} />);

    const howTab = screen.getByRole('tab', { name: /How It Works/i });
    const aboutTab = screen.getByRole('tab', { name: /About/i });

    fireEvent.click(howTab);
    expect(howTab).toHaveAttribute('aria-selected', 'true');
    expect(window.location.hash).toBe('#how');

    fireEvent.click(aboutTab);
    expect(aboutTab).toHaveAttribute('aria-selected', 'true');
    expect(window.location.hash).toBe('#about');
  });

  it('opens signup auth flow when clicking primary Find a Team action', () => {
    let capturedMode = null;
    render(<LandingPage onOpenAuth={(mode) => { capturedMode = mode; }} />);

    fireEvent.click(screen.getByRole('button', { name: 'Find a Team' }));

    expect(capturedMode).toBe('signup');
  });
});

describe('App — Role-Based Shell Routing', () => {
  function StubLanding({ onOpenAuth }) {
    return (
      <div>
        <span>Stub Landing</span>
        <button onClick={() => onOpenAuth('login')}>Sign In Trigger</button>
      </div>
    );
  }

  function StubDashboard({ currentUser }) {
    return <div>Student Shell: {currentUser.name}</div>;
  }

  function StubAdmin({ currentUser }) {
    return <div>Admin Shell: {currentUser.name}</div>;
  }

  it('renders public LandingComponent when no user is signed in', () => {
    const authService = { getCurrentUser: () => null, logout: () => {} };

    render(
      <App
        authService={authService}
        LandingComponent={StubLanding}
        DashboardComponent={StubDashboard}
        AdminComponent={StubAdmin}
      />,
    );

    expect(screen.getByText('Stub Landing')).toBeInTheDocument();
  });

  it('routes student users (even without admin accountType) to DashboardComponent', () => {
    const studentUser = { id: 's-1', name: 'Dev Student', email: 'admin@teammatch.edu', accountType: 'student' };
    const authService = { getCurrentUser: () => studentUser, logout: () => {} };
    const studentService = { getMe: async () => studentUser };

    render(
      <App
        authService={authService}
        studentService={studentService}
        socketService={{ connect: () => {}, disconnect: () => {} }}
        LandingComponent={StubLanding}
        DashboardComponent={StubDashboard}
        AdminComponent={StubAdmin}
      />,
    );

    expect(screen.getByText('Student Shell: Dev Student')).toBeInTheDocument();
    expect(screen.queryByText(/Admin Shell/)).not.toBeInTheDocument();
  });

  it('routes users with accountType === "admin" strictly to AdminComponent', () => {
    const adminUser = { id: 'a-1', name: 'Campus Admin', email: 'gov@uni.edu', accountType: 'admin' };
    const authService = { getCurrentUser: () => adminUser, logout: () => {} };
    const studentService = { getMe: async () => adminUser };

    render(
      <App
        authService={authService}
        studentService={studentService}
        socketService={{ connect: () => {}, disconnect: () => {} }}
        LandingComponent={StubLanding}
        DashboardComponent={StubDashboard}
        AdminComponent={StubAdmin}
      />,
    );

    expect(screen.getByText('Admin Shell: Campus Admin')).toBeInTheDocument();
    expect(screen.queryByText(/Student Shell/)).not.toBeInTheDocument();
  });
});
