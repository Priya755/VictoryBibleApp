import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { hash } from 'bcryptjs';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma.service.js';
import type {
  CreateAdminUserDto,
  ProductImageDto,
  SaveBannerDto,
  SaveCategoryDto,
  SaveProductDto,
  SaveSubcategoryDto,
  SaveFlashMessageDto,
  UpdateStoreSettingDto,
  UpdateAdminUserDto,
} from './admin.dto.js';
import { normalizeAndValidateProductImages } from './product-image-url.js';

function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  listProducts() {
    return this.prisma.product.findMany({
      include: {
        category: true,
        subcategory: true,
        images: { orderBy: { sortOrder: 'asc' } },
      },
      orderBy: { name: 'asc' },
    });
  }

  async createProduct(input: SaveProductDto) {
    if (!input.name?.trim() || !input.categoryId || input.price === undefined) {
      throw new BadRequestException(
        'Product name, category, and price are required',
      );
    }
    await this.validateCategory(input.categoryId);
    await this.validateSubcategory(input.subcategoryId, input.categoryId);
    const images = normalizeAndValidateProductImages(input.images);
    return this.prisma.product
      .create({
        data: {
          name: input.name.trim(),
          slug: input.slug?.trim() || slugify(input.name),
          category: { connect: { id: input.categoryId } },
          ...(input.subcategoryId
            ? { subcategory: { connect: { id: input.subcategoryId } } }
            : {}),
          price: input.price,
          isbn: this.normalizeIsbn(input.isbn) ?? null,
          author: input.author?.trim() || null,
          description: input.description ?? '',
          stockLabel: input.stockLabel ?? false,
          cover: input.cover ?? '#183751',
          coverAccent: input.coverAccent ?? '#db9d4b',
          featured: input.featured ?? false,
          isActive: input.isActive ?? true,
          images: { create: this.toProductImageRows(images) },
        },
        include: {
          category: true,
          subcategory: true,
          images: { orderBy: { sortOrder: 'asc' } },
        },
      })
      .catch((error: unknown) => this.mapProductConflict(error));
  }

  async updateProduct(id: string, input: SaveProductDto) {
    const current = await this.prisma.product.findUnique({
      where: { id },
      select: { categoryId: true, subcategoryId: true },
    });
    if (!current) throw new NotFoundException('Product not found');
    const categoryId = input.categoryId ?? current.categoryId;
    const subcategoryId =
      input.subcategoryId === undefined
        ? current.subcategoryId
        : input.subcategoryId;
    await this.validateCategory(categoryId);
    await this.validateSubcategory(subcategoryId, categoryId);
    const images =
      input.images === undefined
        ? undefined
        : normalizeAndValidateProductImages(input.images);
    if (input.name !== undefined && !input.name.trim()) {
      throw new BadRequestException('Product name cannot be blank');
    }

    return this.prisma.product
      .update({
        where: { id },
        data: {
          ...(input.name === undefined ? {} : { name: input.name.trim() }),
          ...(input.slug === undefined ? {} : { slug: input.slug.trim() }),
          ...(input.categoryId
            ? { category: { connect: { id: input.categoryId } } }
            : {}),
          ...(input.subcategoryId === undefined
            ? {}
            : input.subcategoryId
              ? { subcategory: { connect: { id: input.subcategoryId } } }
              : { subcategory: { disconnect: true } }),
          ...(input.price === undefined ? {} : { price: input.price }),
          ...(input.isbn === undefined
            ? {}
            : { isbn: this.normalizeIsbn(input.isbn) }),
          ...(input.author === undefined
            ? {}
            : { author: input.author?.trim() || null }),
          ...(input.description === undefined
            ? {}
            : { description: input.description }),
          ...(input.stockLabel === undefined
            ? {}
            : { stockLabel: input.stockLabel }),
          ...(images === undefined
            ? {}
            : {
                images: {
                  deleteMany: {},
                  create: this.toProductImageRows(images),
                },
              }),
          ...(input.cover === undefined ? {} : { cover: input.cover }),
          ...(input.coverAccent === undefined
            ? {}
            : { coverAccent: input.coverAccent }),
          ...(input.featured === undefined ? {} : { featured: input.featured }),
          ...(input.isActive === undefined ? {} : { isActive: input.isActive }),
        },
        include: {
          category: true,
          subcategory: true,
          images: { orderBy: { sortOrder: 'asc' } },
        },
      })
      .catch((error: unknown) => this.mapProductConflict(error));
  }

  updateProductName(id: string, name: string) {
    if (!name.trim())
      throw new BadRequestException('Product name cannot be blank');
    return this.prisma.product
      .update({
        where: { id },
        data: { name: name.trim() },
      })
      .catch((error: unknown) => this.mapNotFound(error, 'Product not found'));
  }

  async deactivateProduct(id: string) {
    return this.prisma.product
      .update({
        where: { id },
        data: { isActive: false },
      })
      .catch((error: unknown) => this.mapNotFound(error, 'Product not found'));
  }

  listCategories() {
    return this.prisma.category.findMany({
      include: { subcategories: { orderBy: { name: 'asc' } } },
      orderBy: { name: 'asc' },
    });
  }

  createCategory(input: SaveCategoryDto) {
    if (!input.name?.trim())
      throw new BadRequestException('Category name is required');
    return this.prisma.category
      .create({
        data: {
          name: input.name.trim(),
          slug: input.slug?.trim() || slugify(input.name),
          icon: input.icon ?? 'book-open',
        },
        include: { subcategories: true },
      })
      .catch((error: unknown) =>
        this.mapConflict(error, 'Category slug already exists'),
      );
  }

  updateCategory(id: string, input: SaveCategoryDto) {
    if (input.name !== undefined && !input.name.trim()) {
      throw new BadRequestException('Category name cannot be blank');
    }
    if (input.slug !== undefined && !input.slug.trim()) {
      throw new BadRequestException('Category slug cannot be blank');
    }
    return this.prisma.category
      .update({
        where: { id },
        data: {
          ...(input.name === undefined ? {} : { name: input.name.trim() }),
          ...(input.slug === undefined ? {} : { slug: input.slug.trim() }),
          ...(input.icon === undefined ? {} : { icon: input.icon }),
        },
        include: { subcategories: true },
      })
      .catch((error: unknown) =>
        this.mapDatabaseError(
          error,
          'Category not found',
          'Category slug already exists',
        ),
      );
  }

  async deleteCategory(id: string) {
    const productCount = await this.prisma.product.count({
      where: { categoryId: id },
    });
    if (productCount > 0) {
      throw new BadRequestException(
        'Move or remove this category’s products before deleting it',
      );
    }
    return this.prisma.category
      .delete({ where: { id } })
      .catch((error: unknown) => this.mapNotFound(error, 'Category not found'));
  }

  async createSubcategory(categoryId: string, input: SaveSubcategoryDto) {
    if (!input.name?.trim())
      throw new BadRequestException('Subcategory name is required');
    await this.validateCategory(categoryId);
    return this.prisma.subcategory
      .create({
        data: {
          name: input.name.trim(),
          slug: input.slug?.trim() || slugify(input.name),
          category: { connect: { id: categoryId } },
        },
      })
      .catch((error: unknown) =>
        this.mapConflict(error, 'Subcategory already exists in this category'),
      );
  }

  updateSubcategory(id: string, input: SaveSubcategoryDto) {
    if (input.name !== undefined && !input.name.trim()) {
      throw new BadRequestException('Subcategory name cannot be blank');
    }
    if (input.slug !== undefined && !input.slug.trim()) {
      throw new BadRequestException('Subcategory slug cannot be blank');
    }
    if (input.categoryId) {
      return this.updateSubcategoryWithCategoryValidation(id, input);
    }
    return this.prisma.subcategory
      .update({
        where: { id },
        data: {
          ...(input.name === undefined ? {} : { name: input.name.trim() }),
          ...(input.slug === undefined ? {} : { slug: input.slug.trim() }),
          ...(input.categoryId
            ? { category: { connect: { id: input.categoryId } } }
            : {}),
        },
      })
      .catch((error: unknown) =>
        this.mapDatabaseError(
          error,
          'Subcategory not found',
          'Subcategory already exists in this category',
        ),
      );
  }

  deleteSubcategory(id: string) {
    return this.prisma.subcategory
      .delete({ where: { id } })
      .catch((error: unknown) =>
        this.mapNotFound(error, 'Subcategory not found'),
      );
  }

  listBanners() {
    return this.prisma.banner.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
  }

  getStoreSettings() {
    return this.prisma.storeSetting.findUniqueOrThrow({
      where: { id: 'storefront' },
      select: { tickerMessage: true },
    });
  }

  updateStoreSettings(input: UpdateStoreSettingDto) {
    const tickerMessage = input.tickerMessage.trim();
    if (!tickerMessage) {
      throw new BadRequestException('Ticker message cannot be blank');
    }
    return this.prisma.storeSetting.update({
      where: { id: 'storefront' },
      data: { tickerMessage },
      select: { tickerMessage: true },
    });
  }

  createBanner(input: SaveBannerDto) {
    if (
      !input.eyebrow?.trim() ||
      !input.title?.trim() ||
      !input.buttonLabel?.trim()
    ) {
      throw new BadRequestException(
        'Banner eyebrow, title, and button label are required',
      );
    }
    this.validateImageUrl(input.imageUrl);
    return this.prisma.banner.create({
      data: {
        eyebrow: input.eyebrow.trim(),
        title: input.title.trim(),
        buttonLabel: input.buttonLabel.trim(),
        targetUrl: input.targetUrl ?? '/shop',
        imageUrl: input.imageUrl ?? null,
        theme: input.theme ?? 'hero-one',
        sortOrder: input.sortOrder ?? 0,
        isActive: input.isActive ?? true,
      },
    });
  }

  updateBanner(id: string, input: SaveBannerDto) {
    this.validateImageUrl(input.imageUrl);
    if (input.eyebrow !== undefined && !input.eyebrow.trim()) {
      throw new BadRequestException('Banner eyebrow cannot be blank');
    }
    if (input.title !== undefined && !input.title.trim()) {
      throw new BadRequestException('Banner title cannot be blank');
    }
    if (input.buttonLabel !== undefined && !input.buttonLabel.trim()) {
      throw new BadRequestException('Banner button label cannot be blank');
    }
    return this.prisma.banner
      .update({
        where: { id },
        data: {
          ...(input.eyebrow === undefined
            ? {}
            : { eyebrow: input.eyebrow.trim() }),
          ...(input.title === undefined ? {} : { title: input.title.trim() }),
          ...(input.buttonLabel === undefined
            ? {}
            : { buttonLabel: input.buttonLabel.trim() }),
          ...(input.targetUrl === undefined
            ? {}
            : { targetUrl: input.targetUrl }),
          ...(input.imageUrl === undefined
            ? {}
            : { imageUrl: input.imageUrl || null }),
          ...(input.theme === undefined ? {} : { theme: input.theme }),
          ...(input.sortOrder === undefined
            ? {}
            : { sortOrder: input.sortOrder }),
          ...(input.isActive === undefined ? {} : { isActive: input.isActive }),
        },
      })
      .catch((error: unknown) => this.mapNotFound(error, 'Banner not found'));
  }

  deactivateBanner(id: string) {
    return this.prisma.banner
      .update({ where: { id }, data: { isActive: false } })
      .catch((error: unknown) => this.mapNotFound(error, 'Banner not found'));
  }

  listUsers() {
    return this.prisma.adminUser.findMany({
      select: {
        id: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: { email: 'asc' },
    });
  }

  async createUser(input: CreateAdminUserDto) {
    const passwordHash = await hash(input.password, 12);
    return this.prisma.adminUser
      .create({
        data: {
          email: input.email.trim().toLowerCase(),
          passwordHash,
          role: input.role,
        },
        select: {
          id: true,
          email: true,
          role: true,
          isActive: true,
          createdAt: true,
        },
      })
      .catch((error: unknown) =>
        this.mapConflict(
          error,
          'An admin account with this email already exists',
        ),
      );
  }

  async updateUser(id: string, input: UpdateAdminUserDto, actorId: string) {
    const current = await this.prisma.adminUser.findUnique({ where: { id } });
    if (!current) throw new NotFoundException('Admin account not found');
    const role = input.role ?? current.role;
    const isActive = input.isActive ?? current.isActive;
    if (id === actorId && (role !== current.role || !isActive)) {
      throw new BadRequestException(
        'You cannot change your own role or deactivate your own account',
      );
    }
    if (current.role === 'ADMIN' && (role !== 'ADMIN' || !isActive)) {
      const activeAdmins = await this.prisma.adminUser.count({
        where: { role: 'ADMIN', isActive: true },
      });
      if (activeAdmins <= 1) {
        throw new BadRequestException(
          'At least one active admin account must remain',
        );
      }
    }

    return this.prisma.adminUser
      .update({
        where: { id },
        data: {
          ...(input.email === undefined
            ? {}
            : { email: input.email.trim().toLowerCase() }),
          ...(input.password === undefined
            ? {}
            : { passwordHash: await hash(input.password, 12) }),
          role,
          isActive,
        },
        select: {
          id: true,
          email: true,
          role: true,
          isActive: true,
          createdAt: true,
        },
      })
      .catch((error: unknown) =>
        this.mapDatabaseError(
          error,
          'Admin account not found',
          'An admin account with this email already exists',
        ),
      );
  }

  private async validateSubcategory(
    subcategoryId: string | null | undefined,
    categoryId: string,
  ) {
    if (!subcategoryId) return;
    const subcategory = await this.prisma.subcategory.findFirst({
      where: { id: subcategoryId, categoryId },
      select: { id: true },
    });
    if (!subcategory)
      throw new BadRequestException(
        'Subcategory must belong to the selected category',
      );
  }

  private async validateCategory(categoryId: string) {
    const category = await this.prisma.category.findUnique({
      where: { id: categoryId },
      select: { id: true },
    });
    if (!category) throw new BadRequestException('Choose an existing category');
  }

  private validateImageUrl(imageUrl: string | null | undefined) {
    if (!imageUrl) return;
    let url: URL;
    try {
      url = new URL(imageUrl);
    } catch {
      throw new BadRequestException('Image URL must be a valid Cloudinary URL');
    }
    if (url.protocol !== 'https:' || url.hostname !== 'res.cloudinary.com') {
      throw new BadRequestException('Images must be hosted on Cloudinary');
    }
  }

  private toProductImageRows(images: ProductImageDto[]) {
    return images.map((image, sortOrder) => ({
      provider: image.provider,
      url: image.url.trim(),
      sortOrder,
    }));
  }

  private normalizeIsbn(value: string | null | undefined): string | null {
    if (value === undefined || value === null) return null;
    const isbn = value.replace(/[\s-]/g, '').toUpperCase();
    if (!isbn) return null;
    if (!/^(?:\d{9}[\dX]|\d{13})$/.test(isbn)) {
      throw new BadRequestException('ISBN must be 10 or 13 digits');
    }
    return isbn;
  }

  private mapProductConflict(error: unknown): never {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      const target = String(error.meta?.target ?? '');
      throw new ConflictException(
        target.includes('isbn')
          ? 'A product with this ISBN already exists'
          : 'Product slug already exists',
      );
    }
    throw error;
  }

  private async updateSubcategoryWithCategoryValidation(
    id: string,
    input: SaveSubcategoryDto,
  ) {
    const categoryId = input.categoryId;
    if (!categoryId)
      throw new BadRequestException('Choose an existing category');
    await this.validateCategory(categoryId);
    const productsInOtherCategories = await this.prisma.product.count({
      where: { subcategoryId: id, categoryId: { not: categoryId } },
    });
    if (productsInOtherCategories > 0) {
      throw new BadRequestException(
        'Move the associated products before changing this subcategory’s category',
      );
    }
    return this.prisma.subcategory
      .update({
        where: { id },
        data: {
          ...(input.name === undefined ? {} : { name: input.name.trim() }),
          ...(input.slug === undefined ? {} : { slug: input.slug.trim() }),
          category: { connect: { id: categoryId } },
        },
      })
      .catch((error: unknown) =>
        this.mapDatabaseError(
          error,
          'Subcategory not found',
          'Subcategory already exists in this category',
        ),
      );
  }

  private mapConflict(error: unknown, message: string): never {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new ConflictException(message);
    }
    throw error;
  }

  private mapNotFound(error: unknown, message: string): never {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2025'
    ) {
      throw new NotFoundException(message);
    }
    throw error;
  }

  private mapDatabaseError(
    error: unknown,
    notFound: string,
    conflict: string,
  ): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2025') throw new NotFoundException(notFound);
      if (error.code === 'P2002') throw new ConflictException(conflict);
    }
    throw error;
  }

  listFlashMessages() {
    return this.prisma.flashMessage.findMany({
      orderBy: { sortOrder: 'asc' },
    });
  }

  async createFlashMessage(input: any) {
    if (!input.message?.trim()) {
      throw new BadRequestException('Flash message text is required');
    }

    return this.prisma.flashMessage.create({
      data: {
        message: input.message,
        type: input.type || 'info',
        isActive: input.isActive !== false,
        sortOrder: input.sortOrder || 0,
        startDate: input.startDate ? new Date(input.startDate) : undefined,
        endDate: input.endDate ? new Date(input.endDate) : undefined,
      },
    });
  }

  async updateFlashMessage(id: string, input: any) {
    try {
      return await this.prisma.flashMessage.update({
        where: { id },
        data: {
          message: input.message,
          type: input.type,
          isActive: input.isActive,
          sortOrder: input.sortOrder,
          startDate: input.startDate ? new Date(input.startDate) : undefined,
          endDate: input.endDate ? new Date(input.endDate) : undefined,
        },
      });
    } catch (error) {
      this.mapNotFound(error, 'Flash message not found');
    }
  }

  async deleteFlashMessage(id: string) {
    try {
      return await this.prisma.flashMessage.delete({ where: { id } });
    } catch (error) {
      this.mapNotFound(error, 'Flash message not found');
    }
  }
}
