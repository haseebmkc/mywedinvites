import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
export const dynamic = 'force-dynamic';
export async function GET() {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: 'Please sign in.' }, { status: 401 }); }
  const products = await db.product.findMany({ include: { category: true }, orderBy: { createdAt: 'desc' } });
  return NextResponse.json(products);
}
