import crypto from 'node:crypto';
import { AuditLogRepository } from '../../ports/AuditLogRepository.js';

export class InMemoryAuditLogRepository extends AuditLogRepository {
  constructor() {
    super();
    this.logs = [];
  }

  async save(entry) {
    const record = {
      id: entry.id || crypto.randomUUID(),
      adminId: String(entry.adminId || ''),
      adminEmail: entry.adminEmail || null,
      action: entry.action,
      detail: entry.detail || '',
      category: entry.category || 'governance',
      createdAt: entry.createdAt ? new Date(entry.createdAt) : new Date(),
    };
    this.logs.unshift(record);
    return {
      ...record,
      createdAt: record.createdAt.toISOString(),
    };
  }

  async findAll({ limit = 100, offset = 0 } = {}) {
    const safeLimit = Math.max(1, Math.min(Number(limit) || 100, 200));
    const safeOffset = Math.max(0, Number(offset) || 0);
    return this.logs.slice(safeOffset, safeOffset + safeLimit).map((log) => ({
      ...log,
      createdAt: log.createdAt instanceof Date ? log.createdAt.toISOString() : log.createdAt,
    }));
  }
}

