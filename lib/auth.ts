import crypto from "crypto";

const JWT_SECRET = process.env.JWT_SECRET || "reveste_jwt_secret_token_chave_segura_2026_fatec_poo!";

/**
 * Gera hash seguro para senha utilizando PBKDF2 com Salt aleatório
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, "sha512").toString("hex");
  return `${salt}:${hash}`;
}

/**
 * Valida a senha contra o hash armazenado no banco.
 * Suporta também senhas legadas em texto plano para retrocompatibilidade.
 */
export function verifyPassword(password: string, storedHash?: string | null): boolean {
  if (!storedHash) return false;
  // Se for senha plana legada (sem os dois pontos do salt)
  if (!storedHash.includes(":")) {
    return password === storedHash;
  }
  const [salt, originalHash] = storedHash.split(":");
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, "sha512").toString("hex");
  return hash === originalHash;
}

/**
 * Emite token JWT RFC 7519 com algoritmo HMAC-SHA256
 */
export function signJwt(payload: Record<string, unknown>, expiresInHours: number = 24): string {
  const now = Math.floor(Date.now() / 1000);
  const exp = now + expiresInHours * 3600;

  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const body = Buffer.from(JSON.stringify({ ...payload, iat: now, exp })).toString("base64url");
  const signature = crypto.createHmac("sha256", JWT_SECRET).update(`${header}.${body}`).digest("base64url");

  return `${header}.${body}.${signature}`;
}

/**
 * Valida o token JWT e extrai o payload
 */
export function verifyJwt(authHeaderOrToken?: string | null): Record<string, unknown> | null {
  if (!authHeaderOrToken) return null;
  const token = authHeaderOrToken.startsWith("Bearer ")
    ? authHeaderOrToken.substring(7).trim()
    : authHeaderOrToken.trim();

  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [header, body, signature] = parts;
  const expectedSig = crypto.createHmac("sha256", JWT_SECRET).update(`${header}.${body}`).digest("base64url");

  if (signature !== expectedSig) return null;

  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString());
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < now) return null;
    return payload;
  } catch {
    return null;
  }
}
