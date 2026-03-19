import bcrypt from 'bcryptjs';
import { NextRequest } from 'next/server';
import db from './database';

export interface Admin {
  id: number;
  username: string;
  password: string;
  created_at: string;
}

export class AuthService {
  // Verify admin credentials
  static async verifyAdmin(username: string, password: string): Promise<Admin | null> {
    const row = db.prepare('SELECT * FROM admins WHERE username = ?').get(username) as Admin | undefined;
    if (!row) return null;
    const isValid = await bcrypt.compare(password, row.password);
    return isValid ? row : null;
  }

  // Hash password
  static async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
  }

  // Create admin
  static async createAdmin(username: string, password: string): Promise<number> {
    const hashedPassword = await this.hashPassword(password);
    const result = db
      .prepare('INSERT INTO admins (username, password) VALUES (?, ?)')
      .run(username, hashedPassword);
    return result.lastInsertRowid as number;
  }

  // Get admin by ID
  static getAdminById(id: number): Admin | null {
    return (db.prepare('SELECT * FROM admins WHERE id = ?').get(id) as Admin | undefined) ?? null;
  }
}

const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days — must match cookie maxAge

// Session management for API routes
export function getSessionFromRequest(request: NextRequest): { adminId?: number } {
  try {
    const sessionCookie = request.cookies.get('admin_session');
    if (!sessionCookie) {
      return {};
    }

    const sessionData = JSON.parse(sessionCookie.value);

    // Validate session hasn't exceeded max age server-side
    if (
      !sessionData.timestamp ||
      Date.now() - sessionData.timestamp > SESSION_MAX_AGE_MS
    ) {
      return {};
    }

    return sessionData;
  } catch {
    return {};
  }
}

export function createSessionCookie(adminId: number): string {
  const sessionData = { adminId, timestamp: Date.now() };
  return JSON.stringify(sessionData);
}

