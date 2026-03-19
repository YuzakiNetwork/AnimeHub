import { NextRequest, NextResponse } from 'next/server';
import db from '../../../../lib/database';
import { getSessionFromRequest } from '../../../../lib/auth';

interface News {
  id: number;
  title: string;
  content: string;
  image_url?: string;
  created_at: string;
  updated_at: string;
}

// GET - Fetch all news
export function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10');
    const offset = parseInt(searchParams.get('offset') || '0');

    const { count } = db
      .prepare('SELECT COUNT(*) as count FROM news')
      .get() as { count: number };

    const rows = db
      .prepare('SELECT * FROM news ORDER BY created_at DESC LIMIT ? OFFSET ?')
      .all(limit, offset) as News[];

    return NextResponse.json({
      success: true,
      data: rows,
      pagination: { limit, offset, total: count }
    });
  } catch (error) {
    console.error('Error in news API:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch news' },
      { status: 500 }
    );
  }
}

// POST - Create new news (admin only)
export async function POST(request: NextRequest) {
  try {
    const session = getSessionFromRequest(request);

    if (!session.adminId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { title, content, image_url } = body;

    if (!title || !content) {
      return NextResponse.json(
        { success: false, error: 'Title and content are required' },
        { status: 400 }
      );
    }

    const result = db
      .prepare('INSERT INTO news (title, content, image_url) VALUES (?, ?, ?)')
      .run(title, content, image_url ?? null);

    return NextResponse.json({
      success: true,
      data: {
        id: result.lastInsertRowid,
        title,
        content,
        image_url
      }
    });
  } catch (error) {
    console.error('Error creating news:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create news' },
      { status: 500 }
    );
  }
}

