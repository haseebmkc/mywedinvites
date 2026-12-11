import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { productSchema } from '@/lib/validators';
export const dynamic = 'force-dynamic';
export async function GET() {
  const products = await db.product.findMany({ where: { active: true }, include: { category: true }, orderBy: { createdAt: 'desc' } });
  return NextResponse.json(products);
}
export async function POST(req) {
  try {
    await requireAdmin();
    const parsed = productSchema.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid product.' }, { status: 422 });
    const product = await db.product.create({ data: parsed.data, include: { category: true } });
    return NextResponse.json(product, { status: 201 });
  } catch (e) {
    if (e.message === 'UNAUTHORIZED') return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
    if (e.code === 'P2002') return NextResponse.json({ error: 'That SKU is already in use.' }, { status: 409 });
    return NextResponse.json({ error: 'Could not create product.' }, { status: 500 });
  }
}
