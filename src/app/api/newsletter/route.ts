import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { v4 as uuidv4 } from 'uuid';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { subscribers } from '@/lib/db/schema';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Simple bounded per-IP subscription rate limiter
const subscribeRateMap = new Map<string, { count: number; resetAt: number }>();

function checkSubscribeRateLimit(ip: string): boolean {
  const now = Date.now();
  if (subscribeRateMap.size > 2000) {
    for (const [k, v] of subscribeRateMap.entries()) {
      if (v.resetAt <= now) subscribeRateMap.delete(k);
    }
  }
  const existing = subscribeRateMap.get(ip);
  if (!existing || existing.resetAt <= now) {
    subscribeRateMap.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return true;
  }
  if (existing.count >= 10) {
    return false;
  }
  existing.count += 1;
  return true;
}

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get('x-real-ip')?.trim() ||
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      'local';

    if (!checkSubscribeRateLimit(ip)) {
      return NextResponse.json(
        { error: 'Too many requests. Please wait a few minutes before trying again.' },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
    }

    const rawEmail = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const consent = body.consent === true;

    if (!rawEmail || rawEmail.length > 254 || !EMAIL_REGEX.test(rawEmail)) {
      return NextResponse.json(
        { error: 'Please provide a valid email address.' },
        { status: 400 }
      );
    }

    if (!consent) {
      return NextResponse.json(
        { error: 'Please accept the privacy policy consent to subscribe.' },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const [existing] = await db
      .select()
      .from(subscribers)
      .where(eq(subscribers.email, rawEmail))
      .limit(1);

    if (existing) {
      if (existing.status === 'active') {
        return NextResponse.json({
          success: true,
          alreadySubscribed: true,
          unsubscribeToken: existing.unsubscribeToken,
          message: 'This email is already enrolled in The Reading Circle.',
        });
      }

      const newToken = crypto.randomBytes(24).toString('base64url');
      await db
        .update(subscribers)
        .set({
          status: 'active',
          unsubscribeToken: newToken,
          consentGivenAt: now,
          updatedAt: now,
        })
        .where(eq(subscribers.id, existing.id));

      return NextResponse.json({
        success: true,
        unsubscribeToken: newToken,
        message: 'Welcome back to The Reading Circle.',
      });
    }

    const id = uuidv4();
    const unsubscribeToken = crypto.randomBytes(24).toString('base64url');

    await db.insert(subscribers).values({
      id,
      email: rawEmail,
      status: 'active',
      unsubscribeToken,
      consentGivenAt: now,
      createdAt: now,
      updatedAt: now,
    });

    return NextResponse.json(
      {
        success: true,
        unsubscribeToken,
        message: 'Subscribed successfully.',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Newsletter subscription error:', error);
    return NextResponse.json(
      { error: 'Unable to process subscription right now.' },
      { status: 500 }
    );
  }
}
