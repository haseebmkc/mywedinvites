require('dotenv/config');
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const products = require('./seed-products.json');
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });
(async () => {
  const names = [...new Set(products.map(p => p.cat))];
  const categoryByName = {};
  for (const name of names) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    categoryByName[name] = await prisma.category.upsert({ where: { slug }, update: { name }, create: { name, slug } });
  }
  for (const p of products) {
    const data = { sku:p.sku, title:p.title, description:p.desc || '', tier:p.tier || 'Signature', price:p.rate, moq:p.moq, step:p.step, imageUrl:p.img || '', categoryId:categoryByName[p.cat].id, active:true };
    await prisma.product.upsert({ where: { sku:p.sku }, update: data, create: data });
  }
  console.log(`Seeded ${names.length} categories and ${products.length} products.`);
})().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
