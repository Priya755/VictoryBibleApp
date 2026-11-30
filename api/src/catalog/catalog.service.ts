import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service.js';

const productInclude = {
  category: true,
  subcategory: true,
  images: { orderBy: { sortOrder: 'asc' as const } },
};

type ProductWithRelations = {
  slug: string;
  name: string;
  price: number;
  cover: string;
  coverAccent: string;
  subtitle: string;
  featured: boolean;
  isbn: string | null;
  author: string | null;
  description: string;
  stockLabel: boolean;
  category: { slug: string };
  subcategory: { name: string } | null;
  images: { provider: string; url: string }[];
};

function toPublicProduct(product: ProductWithRelations) {
  const images = product.images.map((image) => ({
    provider: image.provider,
    url: image.url,
  }));
  return {
    id: product.slug,
    name: product.name,
    category: product.category.slug,
    subcategory: product.subcategory?.name,
    price: product.price,
    image: images[0]?.url,
    images,
    isbn: product.isbn ?? undefined,
    author: product.author ?? undefined,
    description: product.description,
    stockLabel: product.stockLabel,
    cover: product.cover,
    coverAccent: product.coverAccent,
    subtitle: product.subtitle,
    featured: product.featured,
  };
}

@Injectable()
export class CatalogService {
  constructor(private readonly prisma: PrismaService) {}

  async getCategories() {
    return this.prisma.category.findMany({
      include: { subcategories: { orderBy: { name: 'asc' } } },
      orderBy: { name: 'asc' },
    });
  }

  getStoreSettings() {
    return this.prisma.storeSetting.findUniqueOrThrow({
      where: { id: 'storefront' },
      select: { tickerMessage: true },
    });
  }

  async getProducts(categorySlug?: string, featured?: boolean) {
    const products = await this.prisma.product.findMany({
      where: {
        isActive: true,
        ...(categorySlug ? { category: { slug: categorySlug } } : {}),
        ...(featured === undefined ? {} : { featured }),
      },
      include: productInclude,
      orderBy: [{ featured: 'desc' }, { name: 'asc' }],
    });
    return products.map(toPublicProduct);
  }

  async getProduct(slug: string) {
    const product = await this.prisma.product.findFirst({
      where: { slug, isActive: true },
      include: productInclude,
    });
    if (!product) return null;
    return toPublicProduct(product);
  }

  getBanners() {
    return this.prisma.banner.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
  }
}
