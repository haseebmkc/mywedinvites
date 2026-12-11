import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { productSchema } from '@/lib/validators';
export async function PATCH(req, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const parsed = productSchema.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid product.' }, { status: 422 });
    const product = await db.product.update({ where: { id }, data: parsed.data, include: { category: true } });
    return NextResponse.json(product);
  } catch (e) {
    if (e.message === 'UNAUTHORIZED') return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
    if (e.code === 'P2002') return NextResponse.json({ error: 'That SKU is already in use.' }, { status: 409 });
    if (e.code === 'P2025') return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
    return NextResponse.json({ error: 'Could not update product.' }, { status: 500 });
  }
}
export async function DELETE(req, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;
    // Soft-delete keeps historical order references intact.
    await db.product.update({ where: { id }, data: { active: false } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e.message === 'UNAUTHORIZED') return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
    if (e.code === 'P2025') return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
    return NextResponse.json({ error: 'Could not archive product.' }, { status: 500 });
  }
}
