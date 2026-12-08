/**
 * Port: AuditLogRepository
 * Defines persistence contract for Admin governance audit records.
 */
export class AuditLogRepository {
  async save(_entry) {
    throw new Error('Method save() must be implemented.');
  }

  async findAll(_options = {}) {
    throw new Error('Method findAll() must be implemented.');
  }
}

