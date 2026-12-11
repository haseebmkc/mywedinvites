import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { categorySchema } from '@/lib/validators';
export const dynamic = 'force-dynamic';
export async function GET() {
  const categories = await db.category.findMany({ orderBy: { name: 'asc' } });
  return NextResponse.json(categories);
}
export async function POST(req) {
  try {
    await requireAdmin();
    const parsed = categorySchema.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: 'Enter a category name (2–50 characters).' }, { status: 422 });
    const name = parsed.data.name;
    let slug = name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    if (!slug) slug = `category-${Date.now().toString(36)}`;
    const category = await db.category.create({ data: { name, slug } });
    return NextResponse.json(category, { status: 201 });
  } catch (e) {
    if (e.message === 'UNAUTHORIZED') return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
    if (e.code === 'P2002') return NextResponse.json({ error: 'This category already exists.' }, { status: 409 });
    return NextResponse.json({ error: 'Could not create category.' }, { status: 500 });
  }
}
