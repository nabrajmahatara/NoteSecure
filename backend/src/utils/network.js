import crypto from 'crypto';

// Only an irreversible network identifier is persisted; the IP itself is never stored.
export function networkHash(headers={},fallback='') {
  const forwarded=headers['x-forwarded-for'];
  let address=(Array.isArray(forwarded)?forwarded[0]:forwarded || fallback || '').split(',')[0].trim().toLowerCase();
  if (address.startsWith('::ffff:')) address=address.slice(7);
  if (address.includes(':')) address=address.split(':').slice(0,4).join(':');
  return crypto.createHash('sha256').update(address || 'unknown-network').digest('hex');
}
