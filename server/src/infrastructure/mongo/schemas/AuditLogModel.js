import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    adminId: { type: String, required: true, index: true },
    adminEmail: { type: String, default: null },
    action: { type: String, required: true },
    detail: { type: String, default: '' },
    category: { type: String, default: 'governance', index: true },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    versionKey: false,
  },
);

auditLogSchema.index({ createdAt: -1 });

export const AuditLogModel =
  mongoose.models.AuditLog || mongoose.model('AuditLog', auditLogSchema);

