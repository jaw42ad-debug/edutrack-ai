import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16;
const SALT_LENGTH = 32;
const TAG_LENGTH = 16;
const KEY_LENGTH = 32;

function getKey(): Buffer {
  const secret = process.env.ENCRYPTION_KEY || 'default-dev-key-please-change-in-prod-32';
  // Derive a 32-byte key from the secret
  return crypto.scryptSync(secret, 'edutrack-salt', KEY_LENGTH);
}

export function encrypt(text: string): string {
  if (!text) return '';
  const key = getKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]).toString('base64');
}

export function decrypt(encryptedData: string): string {
  if (!encryptedData) return '';
  try {
    const key = getKey();
    const data = Buffer.from(encryptedData, 'base64');
    const iv = data.subarray(0, IV_LENGTH);
    const tag = data.subarray(IV_LENGTH, IV_LENGTH + TAG_LENGTH);
    const encrypted = data.subarray(IV_LENGTH + TAG_LENGTH);
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString('utf8');
  } catch (e) {
    console.error('Decryption failed:', e);
    return '';
  }
}

// SHA-256 hashing for audit log immutability
export function hashLog(data: string, previousHash: string = ''): string {
  return crypto
    .createHash('sha256')
    .update(previousHash + data)
    .digest('hex');
}
