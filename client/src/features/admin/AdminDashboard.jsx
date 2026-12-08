import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { adminApi } from '../../api/adminApi.js';
import { projectApi } from '../../api/projectApi.js';
import {
  IconAdmin,
  IconUsers,
  IconProjects,
  IconFlag,
  IconCheck,
  IconWarning,
  IconLogout,
  IconHourglass,
} from '../../components/ui/Icons.jsx';
import {
  computeAdminMetrics,
  filterAdminAccounts,
  filterAdminProjects,
  filterAdminReports,
} from './tabs/adminMetrics.js';
import { AdminOverviewTab } from './tabs/AdminOverviewTab.jsx';
import { AdminProjectsTab } from './tabs/AdminProjectsTab.jsx';
import { AdminAccountsTab } from './tabs/AdminAccountsTab.jsx';
import { AdminReportsTab } from './tabs/AdminReportsTab.jsx';
import { AdminAuditTab } from './tabs/AdminAuditTab.jsx';
import { AdminEvidenceTab } from './tabs/AdminEvidenceTab.jsx';
import {
  ForceCloseProjectModal,
  InspectProjectModal,
} from './modals/AdminModals.jsx';

const defaultConfirm = (msg) => (typeof window !== 'undefined' ? window.confirm(msg) : true);

export function AdminDashboard({
  currentUser,
  onLogout,
  adminService = adminApi,
  projectService = projectApi,
  confirmFn = defaultConfirm,
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const [isHovered, setIsHovered] = useState(false);
  const isExpanded = isHovered;

  const [accounts, setAccounts] = useState([]);
  const [projects, setProjects] = useState([]);
  const [reports, setReports] = useState([]);
  const [evidence, setEvidence] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const toastTimerRef = useRef(null);

  const [accountSearch, setAccountSearch] = useState('');
  const [accountStatusFilter, setAccountStatusFilter] = useState('All');
  const [accountTypeFilter, setAccountTypeFilter] = useState('All');

  const [projectSearch, setProjectSearch] = useState('');
  const [projectCategoryFilter, setProjectCategoryFilter] = useState('All');
  const [projectStatusFilter, setProjectStatusFilter] = useState('All');

  const [reportFilter, setReportFilter] = useState('all');

  const [closeModalProject, setCloseModalProject] = useState(null);
  const [closeReason, setCloseReason] = useState('Violation of campus guidelines');
  const [closingProject, setClosingProject] = useState(false);

  const [inspectProject, setInspectProject] = useState(null);

  const [auditLogs, setAuditLogs] = useState(() => [
    {
      id: 'log-0',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      action: 'System Boot',
      detail: 'Admin Governance Session Initialized with dual-stack authentication.',
      category: 'system',
    },
  ]);

  const addAuditLog = useCallback((action, detail, category = 'governance') => {
    const newEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      action,
      detail,
      category,
    };
    setAuditLogs((prev) => [newEntry, ...prev.slice(0, 49)]);
  }, []);

  const showToast = useCallback((msg, type = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ msg, type });
    toastTimerRef.current = setTimeout(() => setToast(null), 3800);
  }, []);

  const fetchAllData = useCallback(async () => {
    const [accRes, projRes, repRes, auditRes, evidenceRes] = await Promise.allSettled([
      adminService.listAccounts({ limit: 100 }),
      projectService.browseProjects({ limit: 50, status: 'all' }),
      adminService.listReports({ limit: 100 }),
      adminService.listAuditLogs ? adminService.listAuditLogs({ limit: 100 }) : Promise.resolve({ auditLogs: [] }),
      adminService.getEvidence ? adminService.getEvidence() : Promise.resolve({ evidence: null }),
    ]);
    return { accRes, projRes, repRes, auditRes, evidenceRes };
  }, [adminService, projectService]);

  const applyFetchedData = useCallback(({ accRes, projRes, repRes, auditRes, evidenceRes }) => {
    const failures = [];
    if (accRes.status === 'fulfilled' && accRes.value?.accounts) setAccounts(accRes.value.accounts);
    else if (accRes.status === 'rejected') failures.push(accRes.reason?.message || 'accounts');

    if (projRes.status === 'fulfilled' && projRes.value?.projects) setProjects(projRes.value.projects);
    else if (projRes.status === 'rejected') failures.push(projRes.reason?.message || 'projects');

    if (repRes.status === 'fulfilled' && repRes.value?.reports) setReports(repRes.value.reports);
    else if (repRes.status === 'rejected') failures.push(repRes.reason?.message || 'reports');

    if (auditRes?.status === 'fulfilled' && Array.isArray(auditRes.value?.auditLogs) && auditRes.value.auditLogs.length > 0) {
      setAuditLogs(
        auditRes.value.auditLogs.map((entry) => ({
          ...entry,
          timestamp: entry.createdAt ? new Date(entry.createdAt).toLocaleString() : (entry.timestamp || ''),
        })),
      );
    }

    if (evidenceRes?.status === 'fulfilled' && evidenceRes.value?.evidence) {
      setEvidence(evidenceRes.value.evidence);
    }

    if (failures.length > 0) {
      showToast(`Failed to load: ${failures.join(', ')}`, 'error');
    }
  }, [showToast]);

  const loadPlatformData = useCallback(async () => {
    setLoading(true);
    try {
      const result = await fetchAllData();
      applyFetchedData(result);
    } catch (err) {
      showToast(err.message || 'Failed to refresh platform data', 'error');
    } finally {
      setLoading(false);
    }
  }, [fetchAllData, showToast]);

  useEffect(() => {
    let ignore = false;
    fetchAllData()
      .then((result) => {
        if (!ignore) applyFetchedData(result);
      })
      .catch((err) => {
        if (!ignore) showToast(err.message || 'Failed to refresh platform data', 'error');
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    const handleExportAudit = () => {
    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const header = ['Timestamp', 'Action', 'Category', 'Detail', 'Admin Email'].join(',');
    const rows = auditLogs.map((log) =>
      [
        escapeCsv(log.timestamp || log.createdAt || ''),
        escapeCsv(log.action),
        escapeCsv(log.category),
        escapeCsv(log.detail),
        escapeCsv(log.adminEmail || ''),
      ].join(','),
    );
    const csv = [header, ...rows].join('\n');
    if (typeof window !== 'undefined' && typeof Blob !== 'undefined' && URL.createObjectURL) {
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `teammatch-audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
    showToast('Audit log CSV exported.');
  };

  return () => {
      ignore = true;
    };
  }, [fetchAllData, applyFetchedData, showToast]);

  const metrics = useMemo(
    () => computeAdminMetrics({ accounts, projects, reports }),
    [accounts, projects, reports],
  );

  const handleVerifyStudent = async (studentId, studentName) => {
    setActionLoadingId(studentId);
    try {
      const res = await adminService.verifyAccount(studentId);
      showToast(`Student "${studentName}" has been manually verified.`);
      addAuditLog('Student Verified', `Manual verification approved for ${studentName} (${studentId}).`, 'user');
      setAccounts((prev) => prev.map((a) => (
        a.id === studentId
          ? { ...a, isEmailVerified: true, isCampusVerified: res?.student?.isCampusVerified ?? a.isCampusVerified }
          : a
      )));
    } catch (err) {
      showToast(err.message || 'Failed to verify account.', 'error');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDeactivateStudent = async (studentId, studentName) => {
    if (!confirmFn(`Deactivate student "${studentName}"? They will be locked out immediately.`)) return;
    setActionLoadingId(studentId);
    try {
      await adminService.deactivateAccount(studentId);
      showToast(`Account for "${studentName}" deactivated.`);
      addAuditLog('Account Deactivated', `Deactivated ${studentName} (${studentId}).`, 'security');
      setAccounts((prev) => prev.map((a) => (a.id === studentId ? { ...a, isActive: false } : a)));
    } catch (err) {
      showToast(err.message || 'Failed to deactivate account.', 'error');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleReactivateStudent = async (studentId, studentName) => {
    setActionLoadingId(studentId);
    try {
      await adminService.activateAccount(studentId);
      showToast(`Account for "${studentName}" reactivated.`);
      addAuditLog('Account Reactivated', `Access restored for ${studentName} (${studentId}).`, 'security');
      setAccounts((prev) => prev.map((a) => (a.id === studentId ? { ...a, isActive: true } : a)));
    } catch (err) {
      showToast(err.message || 'Failed to reactivate account.', 'error');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleConfirmCloseProject = async () => {
    if (!closeModalProject) return;
    setClosingProject(true);
    try {
      await adminService.adminCloseProject(closeModalProject.id);
      showToast(`Project "${closeModalProject.title}" has been forcefully terminated.`);
      addAuditLog(
        'Project Closed by Admin',
        `Project "${closeModalProject.title}" terminated. Reason: ${closeReason}`,
        'moderation',
      );
      setProjects((prev) => prev.map((p) => (p.id === closeModalProject.id ? { ...p, status: 'closed' } : p)));
      setCloseModalProject(null);
      setCloseReason('Violation of campus guidelines');
    } catch (err) {
      showToast(err.message || 'Failed to close project.', 'error');
    } finally {
      setClosingProject(false);
    }
  };

  const handleReviewReport = async (reportId) => {
    setActionLoadingId(reportId);
    try {
      await adminService.markReportReviewed(reportId);
      showToast('Report marked as reviewed and resolved.');
      addAuditLog('Report Reviewed', `Report #${String(reportId || '').slice(-8)} resolved by admin.`, 'safety');
      setReports((prev) =>
        prev.map((r) => (r.id === reportId ? { ...r, status: 'reviewed', reviewedAt: new Date().toISOString() } : r)),
      );
    } catch (err) {
      showToast(err.message || 'Failed to review report.', 'error');
    } finally {
      setActionLoadingId(null);
    }
  };

  const filteredAccounts = useMemo(
    () => filterAdminAccounts(accounts, { statusFilter: accountStatusFilter, typeFilter: accountTypeFilter, search: accountSearch }),
    [accounts, accountStatusFilter, accountTypeFilter, accountSearch],
  );

  const filteredProjects = useMemo(
    () => filterAdminProjects(projects, { categoryFilter: projectCategoryFilter, statusFilter: projectStatusFilter, search: projectSearch }),
    [projects, projectCategoryFilter, projectStatusFilter, projectSearch],
  );

  const filteredReports = useMemo(
    () => filterAdminReports(reports, reportFilter),
    [reports, reportFilter],
  );

  const navItems = [
    { id: 'overview', label: 'Overview', icon: <IconAdmin size={18} /> },
    { id: 'projects', label: 'Projects', icon: <IconProjects size={18} /> },
    { id: 'accounts', label: 'Accounts', icon: <IconUsers size={18} /> },
    { id: 'reports', label: 'Reports', icon: <IconFlag size={18} />, badge: metrics.pendingReports > 0 ? metrics.pendingReports : null },
    { id: 'evidence', label: 'Evidence', icon: <IconCheck size={18} /> },
    { id: 'audit', label: 'Audit Log', icon: <IconHourglass size={18} /> },
  ];

  const handleExportAudit = () => {
    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const header = ['Timestamp', 'Action', 'Category', 'Detail', 'Admin Email'].join(',');
    const rows = auditLogs.map((log) =>
      [
        escapeCsv(log.timestamp || log.createdAt || ''),
        escapeCsv(log.action),
        escapeCsv(log.category),
        escapeCsv(log.detail),
        escapeCsv(log.adminEmail || ''),
      ].join(','),
    );
    const csv = [header, ...rows].join('\n');
    if (typeof window !== 'undefined' && typeof Blob !== 'undefined' && URL.createObjectURL) {
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `teammatch-audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
    showToast('Audit log CSV exported.');
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F8FAFC', fontFamily: 'var(--font-sans)', color: '#0F1B33', display: 'flex', flexDirection: 'column' }}>
      {toast && (
        <div
          role="status"
          style={{
            position: 'fixed',
            top: '1.25rem',
            right: '1.5rem',
            zIndex: 9999,
            backgroundColor: toast.type === 'error' ? '#EF4444' : '#0F1B33',
            color: '#FFFFFF',
            border: '2px solid #0F1B33',
            padding: '0.85rem 1.5rem',
            fontSize: '0.88rem',
            fontWeight: '700',
            boxShadow: '4px 4px 0px #0F1B33',
            animation: 'fadeIn 0.2s ease',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          {toast.type === 'error' ? <IconWarning size={16} color="#FFFFFF" /> : <IconCheck size={16} color="#10B981" />}
          {toast.msg}
        </div>
      )}

      <header
        style={{
          height: '64px',
          backgroundColor: '#FFFFFF',
          borderBottom: '1.5px solid #0F1B33',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'sticky',
          top: 0,
          zIndex: 60,
          width: '100%',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', height: '100%' }}>
          <div
            style={{
              width: '236px',
              minWidth: '236px',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              padding: '0 1.25rem',
              borderRight: '4px solid #0F1B33',
              gap: '10px',
              boxSizing: 'border-box',
              backgroundColor: '#FFFFFF',
            }}
          >
            <div style={{ position: 'relative', width: '24px', height: '24px', flexShrink: 0 }}>
              <div style={{ position: 'absolute', top: 0, left: 0, width: '15px', height: '15px', border: '2px solid #1F4FE0', backgroundColor: '#FFFFFF' }} />
              <div style={{ position: 'absolute', bottom: 0, right: 0, width: '15px', height: '15px', border: '2px solid #F59E0B', backgroundColor: 'transparent' }} />
            </div>
            <span style={{ fontWeight: '900', fontSize: '1.18rem', color: '#0F1B33', letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>
              TeamMatch
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', paddingLeft: '1.5rem' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '3px 9px', backgroundColor: '#EFF6FF', border: '1px solid #BFDBFE', color: '#1E40AF', fontSize: '0.72rem', fontWeight: '900', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              ADMIN CONSOLE
            </span>

            <span style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', fontSize: '0.82rem', letterSpacing: '0.08em', color: '#475569', whiteSpace: 'nowrap' }}>
              ADMIN / {activeTab.toUpperCase()}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', paddingRight: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '4px 10px', backgroundColor: '#FFFFFF', border: '1.5px solid #0F1B33' }}>
            <div style={{ width: '30px', height: '30px', backgroundColor: '#F59E0B', border: '1.5px solid #0F1B33', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '900', fontSize: '0.82rem', color: '#0F1B33' }}>
              {(currentUser?.name || 'Platform Admin').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || 'PA'}
            </div>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontWeight: '800', fontSize: '0.84rem', color: '#0F1B33', lineHeight: 1.1 }}>
                {currentUser?.name || 'Platform Admin'}
              </div>
              <div style={{ fontSize: '0.65rem', fontWeight: '900', color: '#B45309', letterSpacing: '0.04em' }}>
                ADMINISTRATOR
              </div>
            </div>
          </div>

          <button
            onClick={onLogout}
            type="button"
            title="Log out of Admin session"
            style={{
              padding: '0.45rem 0.85rem',
              backgroundColor: '#FFFFFF',
              color: '#B91C1C',
              border: '1.5px solid #0F1B33',
              boxShadow: '2px 2px 0px #0F1B33',
              fontWeight: '800',
              fontSize: '0.82rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <IconLogout size={15} color="#B91C1C" />
            <span>Logout</span>
          </button>
        </div>
      </header>

      <div style={{ display: 'flex', flex: 1, minHeight: 'calc(100vh - 64px)', position: 'relative' }}>
        <aside
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          style={{
            width: isExpanded ? '236px' : '72px',
            minWidth: isExpanded ? '236px' : '72px',
            backgroundColor: '#FFFFFF',
            borderRight: isExpanded ? '4px solid #0F1B33' : '1.5px solid #0F1B33',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            position: 'fixed',
            top: '64px',
            left: 0,
            height: 'calc(100vh - 64px)',
            zIndex: 50,
            boxShadow: isExpanded ? '0 8px 24px rgba(15, 27, 51, 0.08)' : 'none',
            transition: 'width 0.22s cubic-bezier(0.4, 0, 0.2, 1), min-width 0.22s cubic-bezier(0.4, 0, 0.2, 1), border-right 0.22s ease, box-shadow 0.22s ease',
            overflowX: 'hidden',
            boxSizing: 'border-box',
          }}
        >
          <nav style={{ padding: isExpanded ? '1.25rem 0.85rem' : '1.25rem 0.5rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              const handleExportAudit = () => {
    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const header = ['Timestamp', 'Action', 'Category', 'Detail', 'Admin Email'].join(',');
    const rows = auditLogs.map((log) =>
      [
        escapeCsv(log.timestamp || log.createdAt || ''),
        escapeCsv(log.action),
        escapeCsv(log.category),
        escapeCsv(log.detail),
        escapeCsv(log.adminEmail || ''),
      ].join(','),
    );
    const csv = [header, ...rows].join('\n');
    if (typeof window !== 'undefined' && typeof Blob !== 'undefined' && URL.createObjectURL) {
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `teammatch-audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
    showToast('Audit log CSV exported.');
  };

  return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  type="button"
                  title={item.label}
                  aria-label={item.label}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: isExpanded ? 'space-between' : 'center',
                    padding: isExpanded ? '0.65rem 0.85rem' : '0.65rem 0',
                    border: isActive ? '1.5px solid #1F4FE0' : '1.5px solid transparent',
                    backgroundColor: isActive ? '#EEF3FF' : 'transparent',
                    color: isActive ? '#1F4FE0' : '#475569',
                    fontWeight: isActive ? '800' : '700',
                    fontSize: '0.88rem',
                    cursor: 'pointer',
                    borderRadius: '0px',
                    transition: 'background-color 0.15s ease, border-color 0.15s ease',
                    textAlign: 'left',
                    width: '100%',
                    position: 'relative',
                    boxSizing: 'border-box',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: isExpanded ? '10px' : '0', justifyContent: 'center' }}>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '24px', height: '24px', flexShrink: 0 }}>
                      {item.icon}
                      {item.badge && !isExpanded && (
                        <span style={{ position: 'absolute', top: '-2px', right: '-3px', width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#EA580C', border: '1.5px solid #FFFFFF' }} />
                      )}
                    </div>
                    {isExpanded && <span>{item.label}</span>}
                  </div>

                  {item.badge && isExpanded && (
                    <span style={{ padding: '1px 6px', borderRadius: '999px', border: '1px solid #FED7AA', backgroundColor: '#FFEDD5', color: '#EA580C', fontSize: '0.72rem', fontWeight: '800' }}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div style={{ padding: isExpanded ? '1.25rem 1rem' : '1.25rem 0.5rem', borderTop: '1px solid #EEF2F6' }}>
            <button
              onClick={onLogout}
              type="button"
              title="Logout"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: isExpanded ? 'flex-start' : 'center',
                gap: isExpanded ? '8px' : '0',
                width: '100%',
                padding: '0.65rem 0',
                background: 'none',
                border: 'none',
                color: '#475569',
                fontWeight: '700',
                fontSize: '0.88rem',
                cursor: 'pointer',
                transition: 'color 0.15s ease',
                whiteSpace: 'nowrap',
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '24px', height: '24px', flexShrink: 0 }}>
                <IconLogout size={18} />
              </span>
              {isExpanded && <span>Log Out</span>}
            </button>
          </div>
        </aside>

        <div style={{ width: '72px', minWidth: '72px', flexShrink: 0 }} aria-hidden="true" />

        <main style={{ flex: 1, padding: '2rem 2.25rem', maxWidth: '1380px', width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>
          {activeTab === 'overview' && (
            <AdminOverviewTab
              metrics={metrics}
              auditLogs={auditLogs}
              loading={loading}
              onSyncTelemetry={loadPlatformData}
            />
          )}

          {activeTab === 'projects' && (
            <AdminProjectsTab
              projects={filteredProjects}
              search={projectSearch}
              onSearchChange={setProjectSearch}
              categoryFilter={projectCategoryFilter}
              onCategoryFilterChange={setProjectCategoryFilter}
              statusFilter={projectStatusFilter}
              onStatusFilterChange={setProjectStatusFilter}
              onRefresh={loadPlatformData}
              onInspectProject={setInspectProject}
              onRequestForceClose={setCloseModalProject}
            />
          )}

          {activeTab === 'accounts' && (
            <AdminAccountsTab
              accounts={filteredAccounts}
              search={accountSearch}
              onSearchChange={setAccountSearch}
              statusFilter={accountStatusFilter}
              onStatusFilterChange={setAccountStatusFilter}
              typeFilter={accountTypeFilter}
              onTypeFilterChange={setAccountTypeFilter}
              onRefresh={loadPlatformData}
              onVerifyStudent={handleVerifyStudent}
              onDeactivateStudent={handleDeactivateStudent}
              onReactivateStudent={handleReactivateStudent}
              actionLoadingId={actionLoadingId}
            />
          )}

          {activeTab === 'reports' && (
            <AdminReportsTab
              reports={filteredReports}
              reportFilter={reportFilter}
              onReportFilterChange={setReportFilter}
              onReviewReport={handleReviewReport}
              actionLoadingId={actionLoadingId}
            />
          )}

          {activeTab === 'audit' && (
            <AdminAuditTab
              auditLogs={auditLogs}
              onExportAudit={handleExportAudit}
            />
          )}

          {activeTab === 'evidence' && (
            <AdminEvidenceTab
              evidence={evidence}
              loading={loading}
              onRefresh={loadPlatformData}
              onExportToast={(msg) => showToast(msg)}
            />
          )}
        </main>
      </div>

      <ForceCloseProjectModal
        project={closeModalProject}
        reason={closeReason}
        onReasonChange={setCloseReason}
        closing={closingProject}
        onClose={() => setCloseModalProject(null)}
        onConfirm={handleConfirmCloseProject}
      />

      <InspectProjectModal
        project={inspectProject}
        onClose={() => setInspectProject(null)}
      />
    </div>
  );
}

export default AdminDashboard;
