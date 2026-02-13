const encoder = new TextEncoder();

async function getKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  );
}

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function fromHex(hex: string): Uint8Array {
  const matches = hex.match(/.{2}/g);
  if (!matches) throw new Error('Invalid hex');
  return new Uint8Array(matches.map((b) => parseInt(b, 16)));
}

export async function generateStartToken(
  puzzleId: string,
  date: string,
  secret: string,
): Promise<string> {
  const payload = JSON.stringify({ puzzleId, date, issuedAt: Date.now() });
  const key = await getKey(secret);
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
  return btoa(JSON.stringify({ payload, sig: toHex(sig) }));
}

export async function verifyStartToken(
  token: string,
  secret: string,
): Promise<{ puzzleId: string; date: string; issuedAt: number } | null> {
  try {
    const { payload, sig } = JSON.parse(atob(token));
    const key = await getKey(secret);
    const valid = await crypto.subtle.verify(
      'HMAC',
      key,
      fromHex(sig),
      encoder.encode(payload),
    );
    if (!valid) return null;
    return JSON.parse(payload);
  } catch {
    return null;
  }
}
