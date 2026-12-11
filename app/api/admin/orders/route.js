import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
export const dynamic = 'force-dynamic';
export async function GET() {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: 'Please sign in.' }, { status: 401 }); }
  const orders = await db.order.findMany({ include: { items: true }, orderBy: { createdAt: 'desc' }, take: 200 });
  return NextResponse.json(orders);
}
