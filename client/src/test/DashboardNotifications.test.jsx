import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { DashboardShell } from '../features/dashboard/DashboardShell.jsx';

describe('DashboardShell — Live Notifications, Mark All Read, and Click Routing', () => {
  it('receives live notification:new socket events, displays body preview, routes on click, and clears unread list on Mark all read', async () => {
    const handlers = {};
    const fakeSocket = {
      on: vi.fn((event, cb) => {
        handlers[event] = cb;
      }),
      off: vi.fn((event) => {
        delete handlers[event];
      }),
    };

    const socketChangeSubscribe = vi.fn((cb) => {
      cb(fakeSocket);
      return () => {};
    });

    const notificationApi = {
      listNotifications: vi.fn().mockResolvedValue({ notifications: [] }),
      markNotificationRead: vi.fn().mockResolvedValue({ ok: true }),
      markAllNotificationsRead: vi.fn().mockResolvedValue({ ok: true }),
    };

    render(
      <DashboardShell
        currentUser={{ id: 'jay-1', name: 'Jay Barot', accountType: 'student', isEmailVerified: true }}
        userProfile={{ specialty: 'Backend', skills: ['node.js'] }}
        onLogout={vi.fn()}
        onOpenCreateProject={vi.fn()}
        onOpenEditProfile={vi.fn()}
        onSelectProject={vi.fn()}
        onOpenApply={vi.fn()}
        onOpenManageApplicants={vi.fn()}
        onOpenAdmin={vi.fn()}
        notificationApi={notificationApi}
        socketChangeSubscribe={socketChangeSubscribe}
      />,
    );

    await waitFor(() => expect(notificationApi.listNotifications).toHaveBeenCalled());
    expect(handlers['notification:new']).toBeTypeOf('function');

    // Push a live message notification over Socket.IO without reloading
    act(() => {
      handlers['notification:new']({
        id: 'notif-live-1',
        type: 'new_message',
        title: 'New Message',
        body: 'hello from DEV',
        link: '/conversations/conv-dev-1',
        isRead: false,
        createdAt: '2026-12-08T11:25:00Z',
      });
    });

    // Unread counter badge updates immediately to 1
    expect(screen.getByRole('button', { name: 'Notifications' })).toHaveTextContent('1');

    // Open dropdown -> shows title, body snippet, and Mark all read
    fireEvent.click(screen.getByRole('button', { name: 'Notifications' }));
    expect(screen.getByText('New Message')).toBeInTheDocument();
    expect(screen.getByText('hello from DEV')).toBeInTheDocument();

    // Clicking the notification marks it read, closes dropdown, and routes to existing Messages view
    fireEvent.click(screen.getByText('hello from DEV'));
    await waitFor(() => expect(notificationApi.markNotificationRead).toHaveBeenCalledWith('notif-live-1'));
    expect(screen.getByText('TEAMMATCH / MESSAGES')).toBeInTheDocument();

    // Push a second live notification, then test Mark all read clears unread items from the active dropdown
    act(() => {
      handlers['notification:new']({
        id: 'notif-live-2',
        type: 'APPLICATION_ACCEPTED',
        title: 'Application Accepted',
        body: 'You joined TeamMatch!',
        isRead: false,
        createdAt: '2026-12-08T11:26:00Z',
      });
    });

    fireEvent.click(screen.getByRole('button', { name: 'Notifications' }));
    expect(screen.getByText('You joined TeamMatch!')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Mark all read' }));
    await waitFor(() => expect(notificationApi.markAllNotificationsRead).toHaveBeenCalled());

    expect(screen.getByText(/All caught up — no unread notifications/i)).toBeInTheDocument();
    expect(screen.queryByText('You joined TeamMatch!')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Show earlier \(2\)/i })).toBeInTheDocument();
  });
});
