import {
  Controller,
  Get,
  NotFoundException,
  Param,
  Query,
} from '@nestjs/common';
import { CatalogService } from './catalog.service.js';

@Controller('catalog')
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Get('categories')
  getCategories() {
    return this.catalog.getCategories();
  }

  @Get('settings')
  getStoreSettings() {
    return this.catalog.getStoreSettings();
  }

  @Get('products')
  getProducts(
    @Query('category') category?: string,
    @Query('featured') featured?: string,
  ) {
    if (featured !== undefined && featured !== 'true' && featured !== 'false') {
      throw new NotFoundException('The featured filter must be true or false');
    }
    return this.catalog.getProducts(
      category,
      featured === undefined ? undefined : featured === 'true',
    );
  }

  @Get('products/:slug')
  async getProduct(@Param('slug') slug: string) {
    const product = await this.catalog.getProduct(slug);
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  @Get('banners')
  getBanners() {
    return this.catalog.getBanners();
  }
}
