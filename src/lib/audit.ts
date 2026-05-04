import { prisma } from './prisma';
import { hashLog } from './crypto';

export interface ActivityLogInput {
  userId: string;
  action: string;
  category: string;
  subject?: string;
  module?: string;
  methodology?: string;
  grade?: number;
  durationSeconds?: number;
  metadata?: Record<string, unknown>;
}

/**
 * Logs an activity with cryptographic chaining for immutability.
 * Each log entry's hash includes the previous entry's hash, forming a chain.
 * Tampering with any entry would invalidate all subsequent hashes.
 */
export async function logActivity(input: ActivityLogInput) {
  // Get the most recent log entry to chain from
  const lastLog = await prisma.activityLog.findFirst({
    where: { userId: input.userId },
    orderBy: { createdAt: 'desc' },
  });

  const previousHash = lastLog?.hash || '';

  // Build the data string that gets hashed
  const dataToHash = JSON.stringify({
    userId: input.userId,
    action: input.action,
    category: input.category,
    subject: input.subject,
    module: input.module,
    methodology: input.methodology,
    grade: input.grade,
    durationSeconds: input.durationSeconds,
    metadata: input.metadata,
    timestamp: new Date().toISOString(),
  });

  const hash = hashLog(dataToHash, previousHash);

  return prisma.activityLog.create({
    data: {
      userId: input.userId,
      action: input.action,
      category: input.category,
      subject: input.subject,
      module: input.module,
      methodology: input.methodology,
      grade: input.grade,
      durationSeconds: input.durationSeconds,
      metadata: input.metadata ? JSON.stringify(input.metadata) : null,
      hash,
      previousHash,
    },
  });
}

/**
 * Verifies the integrity of a user's activity log chain.
 * Returns true if the chain is intact, false if tampering detected.
 */
export async function verifyAuditChain(userId: string): Promise<boolean> {
  const logs = await prisma.activityLog.findMany({
    where: { userId },
    orderBy: { createdAt: 'asc' },
  });

  let previousHash = '';
  for (const log of logs) {
    const dataToHash = JSON.stringify({
      userId: log.userId,
      action: log.action,
      category: log.category,
      subject: log.subject,
      module: log.module,
      methodology: log.methodology,
      grade: log.grade,
      durationSeconds: log.durationSeconds,
      metadata: log.metadata ? JSON.parse(log.metadata) : undefined,
      timestamp: log.createdAt.toISOString(),
    });

    const expectedHash = hashLog(dataToHash, previousHash);
    if (log.hash !== expectedHash || log.previousHash !== previousHash) {
      return false;
    }
    previousHash = log.hash;
  }

  return true;
}
