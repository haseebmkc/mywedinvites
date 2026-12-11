import { NextResponse } from 'next/server';
import { v2 as cloudinary } from 'cloudinary';
import { requireAdmin } from '@/lib/auth';
export const runtime = 'nodejs';
export async function POST(req) {
  try {
    await requireAdmin();
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) return NextResponse.json({ error: 'Configure Cloudinary credentials before uploading images.' }, { status: 503 });
    const form = await req.formData();
    const file = form.get('file');
    if (!file || typeof file.arrayBuffer !== 'function') return NextResponse.json({ error: 'Choose an image file.' }, { status: 400 });
    if (!['image/jpeg','image/png','image/webp','image/avif'].includes(file.type)) return NextResponse.json({ error: 'Use JPG, PNG, WebP or AVIF images.' }, { status: 415 });
    if (file.size > 5 * 1024 * 1024) return NextResponse.json({ error: 'Image must be 5 MB or smaller.' }, { status: 413 });
    cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET });
    const dataUri = `data:${file.type};base64,${Buffer.from(await file.arrayBuffer()).toString('base64')}`;
    const result = await cloudinary.uploader.upload(dataUri, { folder: 'mywedinvites/products', resource_type: 'image', transformation: [{ width: 1800, height: 1800, crop: 'limit', quality: 'auto', fetch_format: 'auto' }] });
    return NextResponse.json({ url: result.secure_url });
  } catch (e) {
    if (e.message === 'UNAUTHORIZED') return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
    return NextResponse.json({ error: 'Image upload failed.' }, { status: 500 });
  }
}
