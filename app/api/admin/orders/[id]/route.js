import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
const statuses = ['PENDING', 'CONFIRMED', 'IN_PRODUCTION', 'COMPLETED', 'CANCELLED'];
export async function PATCH(req, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const { status } = await req.json();
    if (!statuses.includes(status)) return NextResponse.json({ error: 'Invalid order status.' }, { status: 422 });
    const order = await db.order.update({ where: { id }, data: { status } });
    return NextResponse.json(order);
  } catch (e) {
    if (e.message === 'UNAUTHORIZED') return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
    if (e.code === 'P2025') return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    return NextResponse.json({ error: 'Could not update order.' }, { status: 500 });
  }
}
