import jwt from "jsonwebtoken";

export const AUTH_COOKIE = "maxxilearn_session";
const JWT_SECRET = process.env.JWT_SECRET || "your-super-secret-key-change-in-production";

interface SessionPayload {
  userId: string;
  email: string;
}

export function createSessionToken(userId: string, email?: string): string {
  const payload: SessionPayload = {
    userId,
    email: email || ""
  };

  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: "7d"
  });
}

export function verifySessionToken(token: string): SessionPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as SessionPayload;
    return decoded;
  } catch (error) {
    console.error("Token verification failed:", error);
    return null;
  }
}
