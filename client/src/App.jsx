import React, { useState, useEffect } from 'react';
import { AuthModal } from './features/auth/AuthModal.jsx';
import { ProfileEditor } from './features/profile/ProfileEditor.jsx';
import { CreateProjectModal } from './features/projects/CreateProjectModal.jsx';
import { ProjectDetailsModal } from './features/projects/ProjectDetailsModal.jsx';
import { ApplyModal } from './features/applications/ApplyModal.jsx';
import { MyApplicationsModal } from './features/applications/MyApplicationsModal.jsx';
import { ManageApplicantsModal } from './features/applications/ManageApplicantsModal.jsx';
import { ChatModal } from './features/messaging/ChatModal.jsx';
import { AdminPortal } from './features/admin/AdminPortal.jsx';
import { AdminDashboard } from './features/admin/AdminDashboard.jsx';
import { DashboardShell } from './features/dashboard/DashboardShell.jsx';
import { LandingPage } from './features/landing/LandingPage.jsx';
import { connectSocket, disconnectSocket } from './api/socketClient.js';
import { authApi } from './api/authApi.js';
import { studentApi } from './api/studentApi.js';

const defaultSocketService = {
  connect: connectSocket,
  disconnect: disconnectSocket,
};

export function App({
  authService = authApi,
  studentService = studentApi,
  socketService = defaultSocketService,
  LandingComponent = LandingPage,
  DashboardComponent = DashboardShell,
  AdminComponent = AdminDashboard,
} = {}) {
  const [currentUser, setCurrentUser] = useState(() => authService.getCurrentUser());
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login');
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [createProjectModalOpen, setCreateProjectModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [applyModalProject, setApplyModalProject] = useState(null);
  const [manageApplicantsProject, setManageApplicantsProject] = useState(null);
  const [myApplicationsModalOpen, setMyApplicationsModalOpen] = useState(false);
  const [chatModalOpen, setChatModalOpen] = useState(false);
  const [chatInitialCounterparty, setChatInitialCounterparty] = useState(null);
  const [dashboardNavRequest, setDashboardNavRequest] = useState(null);
  const [adminPortalOpen, setAdminPortalOpen] = useState(false);
  const [userProfile, setUserProfile] = useState(() => currentUser?.profile || null);
  const [galleryRefreshKey, setGalleryRefreshKey] = useState(0);

  const [dashboardPin, setDashboardPin] = useState('');
  const [verifyingDashboardPin, setVerifyingDashboardPin] = useState(false);
  const [resendingDashboardPin, setResendingDashboardPin] = useState(false);
  const [dashboardVerifyMsg, setDashboardVerifyMsg] = useState(null);
  const [dashboardVerifyError, setDashboardVerifyError] = useState(null);

  const isAdmin = currentUser?.accountType === 'admin';

  useEffect(() => {
    const cached = authService.getCurrentUser();
    if (!cached) return;

    studentService.getMe()
      .then((data) => {
        setCurrentUser(data);
        setUserProfile(data.profile);
        const token = typeof localStorage !== 'undefined' ? localStorage.getItem('tm_access_token') : null;
        if (token) socketService.connect(token);
      })
      .catch(() => {
        authService.logout();
        socketService.disconnect();
        setCurrentUser(null);
        setUserProfile(null);
      });
  }, [authService, studentService, socketService]);

  const handleVerifyDashboardPin = async (e) => {
    e.preventDefault();
    if (!dashboardPin || dashboardPin.trim().length !== 4) {
      setDashboardVerifyError('Please enter a complete 4-digit PIN.');
      return;
    }
    setDashboardVerifyError(null);
    setDashboardVerifyMsg(null);
    setVerifyingDashboardPin(true);
    try {
      await authService.verifyEmail(dashboardPin.trim(), currentUser.email);
      setDashboardVerifyMsg('Email verified & auto-approved! You now have full platform access.');
      const updatedUser = { ...currentUser, isEmailVerified: true };
      setCurrentUser(updatedUser);
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('tm_current_user', JSON.stringify(updatedUser));
      }
      setDashboardPin('');
    } catch (err) {
      setDashboardVerifyError(err.message || 'Verification failed. Please check the PIN.');
    } finally {
      setVerifyingDashboardPin(false);
    }
  };

  const handleResendDashboardPin = async () => {
    setDashboardVerifyError(null);
    setDashboardVerifyMsg(null);
    setResendingDashboardPin(true);
    try {
      const res = await authService.resendVerificationCode(currentUser.email);
      setDashboardVerifyMsg(res.message || 'A new 4-digit code has been dispatched to your email.');
    } catch (err) {
      setDashboardVerifyError(err.message || 'Failed to resend code.');
    } finally {
      setResendingDashboardPin(false);
    }
  };

  const handleLogout = () => {
    socketService.disconnect();
    authService.logout();
    setCurrentUser(null);
    setUserProfile(null);
    setChatModalOpen(false);
  };

  const handleAuthSuccess = (student) => {
    setCurrentUser(student);
    setUserProfile(student.profile);
    setGalleryRefreshKey((k) => k + 1);
    const token = typeof localStorage !== 'undefined' ? localStorage.getItem('tm_access_token') : null;
    if (token) socketService.connect(token);
  };

  const requireAuthenticated = (onAllowed) => {
    if (!currentUser) {
      setAuthModalMode('login');
      setAuthModalOpen(true);
      return;
    }
    onAllowed();
  };

  const handleOpenChat = (counterparty = null) => requireAuthenticated(() => {
    if (!isAdmin) {
      setSelectedProject(null);
      setManageApplicantsProject(null);
      setDashboardNavRequest({
        tab: 'messages',
        counterparty,
        requestKey: Date.now(),
      });
      return;
    }
    setChatInitialCounterparty(counterparty);
    setChatModalOpen(true);
  });

  const handleOpenCreateProject = () => requireAuthenticated(() => {
    setCreateProjectModalOpen(true);
  });

  const handleOpenApply = (proj) => requireAuthenticated(() => {
    setApplyModalProject(proj);
  });

  const handleProfileUpdated = (updatedStudent) => {
    setCurrentUser(updatedStudent);
    setUserProfile(updatedStudent.profile);
  };

  const handleProjectCreated = (_newProject) => {
    setGalleryRefreshKey((k) => k + 1);
  };

  const handleProjectUpdated = (updated) => {
    setSelectedProject(updated);
    setGalleryRefreshKey((k) => k + 1);
  };

  const handleOpenManageApplicants = (proj) => {
    setManageApplicantsProject(proj);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {!currentUser ? (
        <LandingComponent
          modalOpen={authModalOpen || profileModalOpen}
          onOpenAuth={(mode) => { setAuthModalMode(mode); setAuthModalOpen(true); }}
          onOpenProfile={() => setProfileModalOpen(true)}
          onOpenMyApplications={() => setMyApplicationsModalOpen(true)}
          onOpenMessages={() => handleOpenChat(null)}
          onOpenAdmin={() => setAdminPortalOpen(true)}
          onLogout={handleLogout}
        />
      ) : isAdmin ? (
        <AdminComponent
          currentUser={currentUser}
          onLogout={handleLogout}
        />
      ) : (
        <DashboardComponent
          currentUser={currentUser}
          userProfile={userProfile}
          onLogout={handleLogout}
          onOpenCreateProject={handleOpenCreateProject}
          onOpenEditProfile={() => setProfileModalOpen(true)}
          onSelectProject={(proj) => setSelectedProject(proj)}
          onOpenApply={handleOpenApply}
          onOpenManageApplicants={handleOpenManageApplicants}
          onOpenAdmin={() => setAdminPortalOpen(true)}
          navigationRequest={dashboardNavRequest}
          galleryRefreshKey={galleryRefreshKey}
          onDataChanged={() => setGalleryRefreshKey((k) => k + 1)}
          dashboardPin={dashboardPin}
          setDashboardPin={setDashboardPin}
          handleVerifyDashboardPin={handleVerifyDashboardPin}
          handleResendDashboardPin={handleResendDashboardPin}
          verifyingDashboardPin={verifyingDashboardPin}
          resendingDashboardPin={resendingDashboardPin}
          dashboardVerifyError={dashboardVerifyError}
          dashboardVerifyMsg={dashboardVerifyMsg}
        />
      )}

      {authModalOpen && (
        <AuthModal
          initialMode={authModalMode}
          onClose={() => setAuthModalOpen(false)}
          onSuccess={handleAuthSuccess}
        />
      )}

      {profileModalOpen && (
        <ProfileEditor
          currentUser={currentUser}
          onClose={() => setProfileModalOpen(false)}
          onProfileUpdated={handleProfileUpdated}
        />
      )}

      {createProjectModalOpen && (
        <CreateProjectModal
          currentUser={currentUser}
          onClose={() => setCreateProjectModalOpen(false)}
          onProjectCreated={handleProjectCreated}
        />
      )}

      {selectedProject && (
        <ProjectDetailsModal
          project={selectedProject}
          currentUser={currentUser}
          onClose={() => setSelectedProject(null)}
          onProjectUpdated={handleProjectUpdated}
          onOpenApply={(proj) => {
            setSelectedProject(null);
            handleOpenApply(proj);
          }}
          onOpenManageApplicants={(proj) => {
            setSelectedProject(null);
            handleOpenManageApplicants(proj);
          }}
          onMessageCreator={(creator) => {
            setSelectedProject(null);
            handleOpenChat(creator);
          }}
        />
      )}

      {applyModalProject && (
        <ApplyModal
          project={applyModalProject}
          currentUser={currentUser}
          onClose={() => setApplyModalProject(null)}
          onSuccess={() => {
            setGalleryRefreshKey((k) => k + 1);
          }}
        />
      )}

      {manageApplicantsProject && (
        <ManageApplicantsModal
          project={manageApplicantsProject}
          onClose={() => setManageApplicantsProject(null)}
          onApplicantDecided={() => {
            setGalleryRefreshKey((k) => k + 1);
          }}
          onMessageApplicant={(applicant) => {
            setManageApplicantsProject(null);
            handleOpenChat(applicant);
          }}
        />
      )}

      {myApplicationsModalOpen && (
        <MyApplicationsModal
          onClose={() => setMyApplicationsModalOpen(false)}
          onApplicationWithdrawn={() => {
            setGalleryRefreshKey((k) => k + 1);
          }}
        />
      )}

      {chatModalOpen && (
        <ChatModal
          isOpen={chatModalOpen}
          onClose={() => {
            setChatModalOpen(false);
            setChatInitialCounterparty(null);
          }}
          currentStudent={currentUser}
          initialCounterparty={chatInitialCounterparty}
        />
      )}

      {adminPortalOpen && isAdmin && (
        <AdminPortal
          currentUser={currentUser}
          onClose={() => setAdminPortalOpen(false)}
        />
      )}
    </div>
  );
}

export default App;
