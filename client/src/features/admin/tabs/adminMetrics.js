/**
 * Extracts normalized skill labels from a Project or Account document.
 */
export function getEntitySkills(entity) {
  if (Array.isArray(entity?.requiredSkills)) return entity.requiredSkills;
  if (Array.isArray(entity?.profile?.skills)) return entity.profile.skills;
  if (Array.isArray(entity?.skills)) return entity.skills;
  return [];
}

function tallySkills(entities, skillCounts) {
  entities.forEach((item) => {
    getEntitySkills(item).forEach((s) => {
      if (typeof s === 'string') {
        const norm = s.trim();
        if (norm) skillCounts[norm] = (skillCounts[norm] || 0) + 1;
      }
    });
  });
}

/**
 * Computes pure governance and telemetry KPIs from loaded admin datasets.
 */
export function computeAdminMetrics({ accounts = [], projects = [], reports = [] }) {
  const totalAccounts = accounts.length;
  const activeAccounts = accounts.filter((a) => a.isActive).length;
  const verifiedAccounts = accounts.filter((a) => a.isEmailVerified && a.accountType !== 'admin').length;
  const campusVerifiedAccounts = accounts.filter((a) => a.isCampusVerified && a.accountType !== 'admin').length;
  const unverifiedAccounts = accounts.filter((a) => !a.isEmailVerified && a.accountType !== 'admin').length;
  const adminCount = accounts.filter((a) => a.accountType === 'admin').length;

  const totalProjects = projects.length;
  const openProjects = projects.filter((p) => p.status === 'open').length;
  const filledProjects = projects.filter((p) => p.status === 'filled').length;
  const closedProjects = projects.filter((p) => p.status === 'closed').length;

  const totalReports = reports.length;
  const pendingReports = reports.filter((r) => r.status === 'pending').length;
  const reviewedReports = reports.filter((r) => r.status === 'reviewed').length;

  // Composite health: 40% baseline + up to 30% active accounts + up to 30% minus 10% per pending report
  const baseAvailability = 40;
  const accountHealthFactor = totalAccounts > 0 ? Math.round((activeAccounts / totalAccounts) * 30) : 30;
  const safetyPenalty = Math.min(30, pendingReports * 10);
  const safetyHealthFactor = Math.max(0, 30 - safetyPenalty);
  const systemHealth = Math.min(100, Math.max(10, baseAvailability + accountHealthFactor + safetyHealthFactor));
  const healthColor = systemHealth >= 90 ? '#059669' : systemHealth >= 70 ? '#D97706' : '#DC2626';

  let matchingHealth = 50;
  if (activeAccounts > 0) matchingHealth += 25;
  if (openProjects > 0) matchingHealth += 25;

  const skillCounts = {};
  tallySkills(projects, skillCounts);
  if (Object.keys(skillCounts).length === 0) {
    tallySkills(accounts, skillCounts);
  }

  const topSkills = Object.entries(skillCounts)
    .map(([skill, count]) => ({ skill, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  return {
    totalAccounts,
    activeAccounts,
    verifiedAccounts,
    campusVerifiedAccounts,
    unverifiedAccounts,
    adminCount,
    totalProjects,
    openProjects,
    filledProjects,
    closedProjects,
    totalReports,
    pendingReports,
    reviewedReports,
    systemHealth,
    healthColor,
    matchingHealth,
    topSkills,
  };
}

export function filterAdminAccounts(accounts, { statusFilter, typeFilter, search }) {
  const q = search.trim().toLowerCase();
  return accounts.filter((a) => {
    if (statusFilter === 'Active' && !a.isActive) return false;
    if (statusFilter === 'Deactivated' && a.isActive) return false;
    if (statusFilter === 'Unverified' && a.isEmailVerified) return false;
    if (typeFilter === 'Student' && a.accountType !== 'student') return false;
    if (typeFilter === 'Admin' && a.accountType !== 'admin') return false;
    if (q) {
      const matchName = (a.name || '').toLowerCase().includes(q);
      const matchEmail = (a.email || '').toLowerCase().includes(q);
      if (!matchName && !matchEmail) return false;
    }
    return true;
  });
}

export function filterAdminProjects(projects, { categoryFilter, statusFilter, search }) {
  const q = search.trim().toLowerCase();
  return projects.filter((p) => {
    if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
    if (statusFilter !== 'All' && p.status !== statusFilter.toLowerCase()) return false;
    if (q) {
      const matchTitle = (p.title || '').toLowerCase().includes(q);
      const matchDesc = (p.description || '').toLowerCase().includes(q);
      const matchCreator =
        (p.creator?.name || '').toLowerCase().includes(q) ||
        (p.creator?.email || '').toLowerCase().includes(q) ||
        (p.creatorId || '').toLowerCase().includes(q);
      const matchSkills = getEntitySkills(p).some((s) => typeof s === 'string' && s.toLowerCase().includes(q));
      if (!matchTitle && !matchDesc && !matchCreator && !matchSkills) return false;
    }
    return true;
  });
}

export function filterAdminReports(reports, reportFilter) {
  return reports.filter((r) => {
    if (reportFilter === 'pending' && r.status !== 'pending') return false;
    if (reportFilter === 'reviewed' && r.status !== 'reviewed') return false;
    return true;
  });
}
