import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { subscribers } from '@/lib/db/schema';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const token = typeof body?.token === 'string' ? body.token.trim() : '';

    if (!token || token.length < 16) {
      return NextResponse.json({ error: 'Invalid unsubscribe token.' }, { status: 400 });
    }

    // GDPR-aligned erasure: remove the subscriber record immediately on opt-out
    const deleted = await db
      .delete(subscribers)
      .where(eq(subscribers.unsubscribeToken, token))
      .returning({ id: subscribers.id });

    if (deleted.length === 0) {
      return NextResponse.json(
        { error: 'Subscription not found or already unsubscribed.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Your email has been permanently erased from our mailing list.',
    });
  } catch (error) {
    console.error('Unsubscribe error:', error);
    return NextResponse.json(
      { error: 'Unable to process unsubscribe request.' },
      { status: 500 }
    );
  }
}
