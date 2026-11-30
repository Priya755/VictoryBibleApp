import { PrismaPg } from '@prisma/adapter-pg';
import { hash } from 'bcryptjs';
import 'dotenv/config';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { categories, products } from '../../lib/products.js';

const databaseUrl = process.env.DATABASE_URL;
const adminEmail = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase();
const adminPassword = process.env.BOOTSTRAP_ADMIN_PASSWORD;

if (!databaseUrl) throw new Error('DATABASE_URL must be set before seeding');
if (!adminEmail || !adminPassword || adminPassword.length < 12) {
  throw new Error('Set BOOTSTRAP_ADMIN_EMAIL and a BOOTSTRAP_ADMIN_PASSWORD of at least 12 characters');
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: databaseUrl }) });

async function seed(bootstrapEmail: string, bootstrapPassword: string) {
  const categoryIds = new Map<string, string>();
  for (const category of categories) {
    const saved = await prisma.category.upsert({
      where: { slug: category.slug },
      create: category,
      update: {},
    });
    categoryIds.set(category.slug, saved.id);
  }

  const subcategoryIds = new Map<string, string>();
  for (const product of products) {
    if (!product.subcategory) continue;
    const categoryId = categoryIds.get(product.category);
    if (!categoryId) throw new Error(`Missing category for product ${product.id}`);
    const slug = product.subcategory.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const saved = await prisma.subcategory.upsert({
      where: { categoryId_slug: { categoryId, slug } },
      create: { name: product.subcategory, slug, categoryId },
      update: {},
    });
    subcategoryIds.set(`${categoryId}:${product.subcategory}`, saved.id);
  }

  for (const product of products) {
    const categoryId = categoryIds.get(product.category);
    if (!categoryId) throw new Error(`Missing category for product ${product.id}`);
    await prisma.product.upsert({
      where: { slug: product.id },
      create: {
        slug: product.id,
        name: product.name,
        categoryId,
        subcategoryId: product.subcategory
          ? subcategoryIds.get(`${categoryId}:${product.subcategory}`)
          : null,
        price: product.price,
        cover: product.cover,
        coverAccent: product.coverAccent,
        subtitle: product.subtitle,
        featured: product.featured ?? false,
        isbn: product.isbn ?? null,
        author: product.author ?? null,
        description: product.description ?? '',
        stockLabel: product.stockLabel ?? false,
        images: product.image
          ? { create: [{ provider: 'CLOUDINARY', url: product.image, sortOrder: 0 }] }
          : undefined,
      },
      update: {},
    });
  }

  const banners = [
    {
      eyebrow: 'Bibles  •  Christian Books  •  Inspiring Gifts',
      title: 'Grow Your Faith.\nDiscover His Word.',
      buttonLabel: 'Shop Now',
      targetUrl: '/shop',
      theme: 'hero-one',
      sortOrder: 0,
    },
    {
      eyebrow: 'A little hope for every day',
      title: 'Find Peace in\nEvery Page.',
      buttonLabel: 'Explore Books',
      targetUrl: '/shop',
      theme: 'hero-two',
      sortOrder: 1,
    },
    {
      eyebrow: 'Thoughtful gifts, lasting faith',
      title: 'Share His Light.\nGive with Love.',
      buttonLabel: 'Find a Gift',
      targetUrl: '/gifts',
      theme: 'hero-three',
      sortOrder: 2,
    },
  ];

  for (const banner of banners) {
    await prisma.banner.upsert({
      where: { id: `seed-${banner.theme}` },
      create: { id: `seed-${banner.theme}`, ...banner },
      update: {},
    });
  }

  const existingAdmin = await prisma.adminUser.findUnique({ where: { email: bootstrapEmail } });
  if (!existingAdmin) {
    await prisma.adminUser.create({
      data: {
        email: bootstrapEmail,
        passwordHash: await hash(bootstrapPassword, 12),
        role: 'ADMIN',
      },
    });
  }
}

try {
  await seed(adminEmail, adminPassword);
  console.log('Database seed completed');
} finally {
  await prisma.$disconnect();
}
