import crypto from 'crypto';
export const token = (bytes = 32) => crypto.randomBytes(bytes).toString('base64url');
export const hash = value => crypto.createHash('sha256').update(value).digest('hex');
export const slug = () => token(9).toLowerCase();
