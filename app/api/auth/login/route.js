import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { createSession } from '@/lib/auth';
import { checkRateLimit } from '@/lib/rate-limit';
export const runtime = 'nodejs';
export async function POST(req) {
  try {
    const rate = await checkRateLimit(req, 'login');
    if (!rate.configured && process.env.NODE_ENV === 'production') return NextResponse.json({ error: 'Login protection is not configured. Contact the site administrator.' }, { status: 503 });
    if (!rate.allowed) return NextResponse.json({ error: 'Too many sign-in attempts. Please wait and try again.' }, { status: 429 });
    const { email, password } = await req.json();
    if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD_HASH) return NextResponse.json({ error: 'Admin credentials are not configured.' }, { status: 503 });
    const valid = typeof email === 'string' && typeof password === 'string' && email.toLowerCase() === process.env.ADMIN_EMAIL.toLowerCase() && await bcrypt.compare(password, process.env.ADMIN_PASSWORD_HASH);
    if (!valid) return NextResponse.json({ error: 'Email or password is incorrect.' }, { status: 401 });
    await createSession(email);
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ error: 'Unable to sign in.' }, { status: 400 }); }
}
