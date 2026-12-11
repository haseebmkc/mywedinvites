import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { orderSchema } from '@/lib/validators';
import { checkRateLimit } from '@/lib/rate-limit';
import { normalizeWhatsAppNumber } from '@/lib/phone.mjs';
export const runtime = 'nodejs';
const MAX_INT = 2147483647;
export async function POST(req) {
  try {
    const rate = await checkRateLimit(req, 'order');
    if (!rate.configured && process.env.NODE_ENV === 'production') return NextResponse.json({ error: 'Order protection is not configured. Please contact the site administrator.' }, { status: 503 });
    if (!rate.allowed) return NextResponse.json({ error: 'Too many enquiries from this connection. Please wait and try again.' }, { status: 429 });
    const parsed = orderSchema.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Please check your details.' }, { status: 422 });
    const input = parsed.data;
    const quantities = new Map();
    for (const item of input.items) quantities.set(item.productId, (quantities.get(item.productId) || 0) + item.quantity);
    const normalizedItems = [...quantities.entries()].map(([productId, quantity]) => ({ productId, quantity }));
    const ids = normalizedItems.map(i => i.productId);
    const order = await db.$transaction(async tx => {
      const products = await tx.product.findMany({ where: { id: { in: ids }, active: true } });
      if (products.length !== ids.length) throw new Error('PRODUCT_UNAVAILABLE');
      const byId = new Map(products.map(p => [p.id, p]));
      const orderItems = normalizedItems.map(item => {
        const p = byId.get(item.productId);
        if (item.quantity < p.moq || (item.quantity - p.moq) % p.step !== 0) throw new Error(`Quantity for ${p.title} must start at ${p.moq} and increase by ${p.step}.`);
        const lineTotal = p.price * item.quantity;
        if (!Number.isSafeInteger(lineTotal) || lineTotal > MAX_INT) throw new Error(`The total for ${p.title} exceeds the supported order limit.`);
        return { productId: p.id, title: p.title, sku: p.sku, unitPrice: p.price, quantity: item.quantity, lineTotal };
      });
      const subtotal = orderItems.reduce((sum, item) => sum + item.lineTotal, 0);
      if (!Number.isSafeInteger(subtotal) || subtotal > MAX_INT) throw new Error('The total order exceeds the supported order limit.');
      return tx.order.create({ data: {
        orderNumber: `MWI-${Date.now().toString().slice(-8)}-${Math.floor(Math.random()*90+10)}`,
        customerName: input.customerName, phone: normalizeWhatsAppNumber(input.phone) || input.phone, email: input.email, city: input.city,
        eventDate: input.eventDate, brideName: input.brideName, groomName: input.groomName,
        eventType: input.eventType, venue: input.venue, notes: input.notes, subtotal,
        items: { create: orderItems }
      }, include: { items: true } });
    });
    return NextResponse.json({ id: order.id, orderNumber: order.orderNumber, subtotal: order.subtotal }, { status: 201 });
  } catch (e) {
    if (e.message === 'PRODUCT_UNAVAILABLE') return NextResponse.json({ error: 'One or more selected products are no longer available. Refresh and try again.' }, { status: 409 });
    if (typeof e.message === 'string' && e.message.startsWith('Quantity for')) return NextResponse.json({ error: e.message }, { status: 422 });
    if (typeof e.message === 'string' && e.message.includes('exceeds the supported order limit')) return NextResponse.json({ error: e.message }, { status: 422 });
    return NextResponse.json({ error: 'Your order could not be submitted. Please try again.' }, { status: 500 });
  }
}
