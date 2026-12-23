import { put } from '@vercel/blob';

function getServerEnv(): Record<string, string | undefined> {
  return (
    (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {}
  );
}

const SERVER_ENV = getServerEnv();
const FIREBASE_PROJECT_ID = SERVER_ENV.FIREBASE_PROJECT_ID || 'gen-lang-client-0886218863';
const FIRESTORE_DB_ID =
  SERVER_ENV.FIRESTORE_DATABASE_ID || 'ai-studio-7c4b8c02-9618-49c4-967d-b40d26ffae7c';
const FIREBASE_JWK_URL =
  'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

const BOOTSTRAPPED_ADMIN_EMAILS = new Set([
  'dianisparkles002@gmail.com',
  'dianisparkles8@gmail.com',
  'mutisojackson55@gmail.com',
]);

const ALLOWED_MIME_TYPES = new Map<string, string>([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
  ['image/gif', 'gif'],
  ['image/avif', 'avif'],
]);

const ALLOWED_FOLDERS = new Set([
  'hero',
  'card',
  'thumb',
  'menu',
  'rooms',
  'catering',
  'gallery',
  'events',
  'general',
]);
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB (under Vercel serverless 4.5 MB limit)

interface FirebaseJwk extends JsonWebKey {
  kid?: string;
}

interface JwkCache {
  keys: Map<string, FirebaseJwk>;
  expiresAt: number;
}

let jwkCache: JwkCache | null = null;

function jsonResponse(body: Record<string, unknown>, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

function decodeBase64Url(input: string): Uint8Array<ArrayBuffer> {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function randomHex(byteCount: number): string {
  const bytes = new Uint8Array(byteCount);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function getFirebasePublicKeys(): Promise<Map<string, FirebaseJwk>> {
  const now = Date.now();
  if (jwkCache && jwkCache.expiresAt > now) {
    return jwkCache.keys;
  }

  const res = await fetch(FIREBASE_JWK_URL, { signal: AbortSignal.timeout(5000) });
  if (!res.ok) {
    throw new Error('Unable to fetch Firebase verification keys.');
  }

  const cacheControl = res.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const ttlSeconds = maxAgeMatch ? Math.min(Number(maxAgeMatch[1]), 3600) : 1800;

  const data = (await res.json()) as { keys?: FirebaseJwk[] };
  const keys = new Map<string, FirebaseJwk>();
  for (const key of data.keys || []) {
    if (key.kid) {
      keys.set(key.kid, key);
    }
  }

  if (keys.size === 0) {
    throw new Error('Firebase verification key set was empty.');
  }

  jwkCache = {
    keys,
    expiresAt: now + Math.max(60, ttlSeconds) * 1000,
  };
  return keys;
}

interface VerifiedToken {
  uid: string;
  email: string;
  emailVerified: boolean;
}

async function verifyFirebaseIdToken(token: string): Promise<VerifiedToken | null> {
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  let header: { alg?: string; kid?: string };
  let payload: {
    iss?: string;
    aud?: string;
    sub?: string;
    exp?: number;
    iat?: number;
    email?: string;
    email_verified?: boolean;
  };

  try {
    const decoder = new TextDecoder();
    header = JSON.parse(decoder.decode(decodeBase64Url(parts[0]))) as typeof header;
    payload = JSON.parse(decoder.decode(decodeBase64Url(parts[1]))) as typeof payload;
  } catch {
    return null;
  }

  if (header.alg !== 'RS256' || !header.kid) return null;

  const keys = await getFirebasePublicKeys();
  const jwk = keys.get(header.kid);
  if (!jwk) return null;

  const cryptoKey = await globalThis.crypto.subtle.importKey(
    'jwk',
    jwk,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['verify'],
  );

  const signingInput = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
  const signature = decodeBase64Url(parts[2]);
  const validSig = await globalThis.crypto.subtle.verify(
    'RSASSA-PKCS1-v1_5',
    cryptoKey,
    signature,
    signingInput,
  );
  if (!validSig) return null;

  const nowSec = Math.floor(Date.now() / 1000);
  const expectedIssuer = `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`;
  if (
    payload.iss !== expectedIssuer ||
    payload.aud !== FIREBASE_PROJECT_ID ||
    typeof payload.sub !== 'string' ||
    payload.sub.length === 0 ||
    payload.sub.length > 128 ||
    typeof payload.exp !== 'number' ||
    payload.exp <= nowSec ||
    typeof payload.iat !== 'number' ||
    payload.iat > nowSec + 300
  ) {
    return null;
  }

  return {
    uid: payload.sub,
    email: typeof payload.email === 'string' ? payload.email.toLowerCase() : '',
    emailVerified: payload.email_verified === true,
  };
}

async function isAuthorizedAdmin(verified: VerifiedToken, rawIdToken: string): Promise<boolean> {
  if (!verified.emailVerified) return false;
  if (verified.email && BOOTSTRAPPED_ADMIN_EMAILS.has(verified.email)) {
    return true;
  }

  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(verified.uid)) return false;
  const safeUid = encodeURIComponent(verified.uid);
  const docUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    FIREBASE_PROJECT_ID,
  )}/databases/${encodeURIComponent(FIRESTORE_DB_ID)}/documents/admins/${safeUid}`;

  const res = await fetch(docUrl, {
    method: 'GET',
    headers: { Authorization: `Bearer ${rawIdToken}` },
    signal: AbortSignal.timeout(5000),
  });
  return res.ok;
}

function matchesImageMagicBytes(bytes: Uint8Array, mime: string): boolean {
  if (bytes.length < 12) return false;
  switch (mime) {
    case 'image/jpeg':
      return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    case 'image/png':
      return (
        bytes[0] === 0x89 &&
        bytes[1] === 0x50 &&
        bytes[2] === 0x4e &&
        bytes[3] === 0x47 &&
        bytes[4] === 0x0d &&
        bytes[5] === 0x0a &&
        bytes[6] === 0x1a &&
        bytes[7] === 0x0a
      );
    case 'image/webp':
      return (
        bytes[0] === 0x52 &&
        bytes[1] === 0x49 &&
        bytes[2] === 0x46 &&
        bytes[3] === 0x46 &&
        bytes[8] === 0x57 &&
        bytes[9] === 0x45 &&
        bytes[10] === 0x42 &&
        bytes[11] === 0x50
      );
    case 'image/gif':
      return (
        bytes[0] === 0x47 &&
        bytes[1] === 0x49 &&
        bytes[2] === 0x46 &&
        bytes[3] === 0x38 &&
        (bytes[4] === 0x37 || bytes[4] === 0x39) &&
        bytes[5] === 0x61
      );
    case 'image/avif': {
      const isFtyp =
        bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70;
      const brand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
      return isFtyp && (brand === 'avif' || brand === 'avis' || brand === 'mif1' || brand === 'msf1');
    }
    default:
      return false;
  }
}

function sanitizeFileStem(rawName: string): string {
  const withoutExt = rawName.replace(/\.[^.]+$/, '');
  const cleaned = withoutExt
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return cleaned || 'photo';
}

function resolveBlobToken(): string {
  const env = getServerEnv();
  const direct = (env.BLOB_READ_WRITE_TOKEN || env.DIANISPARKLES_READ_WRITE_TOKEN || '').trim();
  if (direct) return direct;
  for (const [key, value] of Object.entries(env)) {
    if (
      key.endsWith('_READ_WRITE_TOKEN') &&
      typeof value === 'string' &&
      value.trim().startsWith('vercel_blob_rw_')
    ) {
      return value.trim();
    }
  }
  return '';
}

export async function POST(request: Request): Promise<Response> {
  try {
    const authHeader = request.headers.get('authorization') || '';
    const match = authHeader.match(/^Bearer\s+(\S+)$/i);
    if (!match) {
      return jsonResponse({ error: 'Please sign in as an admin to upload images.' }, 401);
    }

    const rawIdToken = match[1];
    const verified = await verifyFirebaseIdToken(rawIdToken);
    if (!verified) {
      return jsonResponse({ error: 'Your sign-in session expired. Please sign in again.' }, 401);
    }

    const allowed = await isAuthorizedAdmin(verified, rawIdToken);
    if (!allowed) {
      return jsonResponse({ error: 'Only verified admin accounts can upload images.' }, 403);
    }

    const blobToken = resolveBlobToken();
    if (!blobToken) {
      return jsonResponse(
        {
          error:
            'Vercel Blob is not connected yet. Set BLOB_READ_WRITE_TOKEN or DIANISPARKLES_READ_WRITE_TOKEN in Vercel Environment Variables and redeploy.',
          code: 'BLOB_NOT_CONFIGURED',
        },
        503,
      );
    }

    const contentTypeHeader = request.headers.get('content-type') || '';
    if (!contentTypeHeader.toLowerCase().includes('multipart/form-data')) {
      return jsonResponse({ error: 'Expected a multipart/form-data image upload.' }, 400);
    }

    const declaredLength = Number(request.headers.get('content-length') || '0');
    if (Number.isFinite(declaredLength) && declaredLength > 4.5 * 1024 * 1024) {
      return jsonResponse({ error: 'Upload request is too large (max 4 MB image).' }, 413);
    }

    const formData = await request.formData();
    const file = formData.get('file');
    if (
      !file ||
      typeof file !== 'object' ||
      typeof (file as Blob).arrayBuffer !== 'function'
    ) {
      return jsonResponse({ error: 'No image file was provided.' }, 400);
    }
    const uploadBlob = file as Blob & { name?: string };

    const mime = (uploadBlob.type || '').toLowerCase();
    const ext = ALLOWED_MIME_TYPES.get(mime);
    if (!ext) {
      return jsonResponse(
        { error: 'Unsupported image format. Please upload JPG, PNG, WebP, GIF, or AVIF.' },
        400,
      );
    }

    if (uploadBlob.size <= 0 || uploadBlob.size > MAX_UPLOAD_BYTES) {
      return jsonResponse({ error: 'Image must be larger than 0 bytes and under 4 MB.' }, 400);
    }

    const arrayBuffer = await uploadBlob.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    if (!matchesImageMagicBytes(bytes, mime)) {
      return jsonResponse(
        { error: 'The uploaded file content does not match the declared image format.' },
        400,
      );
    }

    const rawFolder = String(formData.get('folder') || 'general').toLowerCase();
    const folder = ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : 'general';
    const rawName = typeof uploadBlob.name === 'string' && uploadBlob.name ? uploadBlob.name : 'photo';
    const stem = sanitizeFileStem(rawName);
    const uniqueId = randomHex(6);
    const pathname = `media/${folder}/${Date.now()}-${uniqueId}-${stem}.${ext}`;

    const uploadBody = new Blob([arrayBuffer], { type: mime });
    const blob = await put(pathname, uploadBody, {
      access: 'public',
      addRandomSuffix: true,
      contentType: mime,
      token: blobToken,
    });

    return jsonResponse(
      {
        url: blob.url,
        pathname: blob.pathname,
        size: bytes.byteLength,
        contentType: mime,
      },
      200,
    );
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    const lower = rawMsg.toLowerCase();
    console.error('Vercel Blob upload error:', rawMsg);

    if (
      lower.includes('access denied') ||
      lower.includes('invalid token') ||
      lower.includes('unauthorized') ||
      lower.includes('forbidden')
    ) {
      return jsonResponse(
        {
          error:
            'Vercel Blob rejected the token. Check that your rotated DIANISPARKLES_READ_WRITE_TOKEN is saved in Vercel Environment Variables and redeploy.',
        },
        403,
      );
    }
    if (lower.includes('private') && lower.includes('public')) {
      return jsonResponse(
        {
          error:
            'Your Vercel Blob store is set to Private. Create a Public Blob store so live website images can load for visitors.',
        },
        400,
      );
    }
    if (lower.includes('store') && (lower.includes('not found') || lower.includes('does not exist'))) {
      return jsonResponse(
        {
          error:
            'Vercel Blob store could not be found. Reconnect the Blob store to this project in Vercel Storage and redeploy.',
        },
        404,
      );
    }
    return jsonResponse({ error: 'Image upload failed. Please try again.' }, 500);
  }
}

export function GET(): Response {
  return jsonResponse({ error: 'Method not allowed.' }, 405);
}
