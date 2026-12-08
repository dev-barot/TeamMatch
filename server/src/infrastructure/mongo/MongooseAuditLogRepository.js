import crypto from 'node:crypto';
import { AuditLogRepository } from '../../ports/AuditLogRepository.js';
import { AuditLogModel } from './schemas/AuditLogModel.js';

export class MongooseAuditLogRepository extends AuditLogRepository {
  async save(entry) {
    const id = entry.id || crypto.randomUUID();
    const doc = await AuditLogModel.create({
      _id: id,
      adminId: String(entry.adminId || ''),
      adminEmail: entry.adminEmail || null,
      action: entry.action,
      detail: entry.detail || '',
      category: entry.category || 'governance',
    });
    return this._toDTO(doc.toObject());
  }

  async findAll({ limit = 100, offset = 0 } = {}) {
    const safeLimit = Math.max(1, Math.min(Number(limit) || 100, 200));
    const safeOffset = Math.max(0, Number(offset) || 0);
    const docs = await AuditLogModel.find({})
      .sort({ createdAt: -1 })
      .skip(safeOffset)
      .limit(safeLimit)
      .lean();
    return docs.map((d) => this._toDTO(d));
  }

  _toDTO(doc) {
    return {
      id: doc._id,
      adminId: doc.adminId,
      adminEmail: doc.adminEmail || null,
      action: doc.action,
      detail: doc.detail || '',
      category: doc.category || 'governance',
      createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : doc.createdAt,
    };
  }
}

