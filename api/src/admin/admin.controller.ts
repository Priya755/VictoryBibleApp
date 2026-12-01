import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AdminRole } from '../generated/prisma/client.js';
import { CurrentAdmin } from '../auth/current-admin.decorator.js';
import type { AdminSession } from '../auth/auth.types.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import {
  CreateAdminUserDto,
  SaveBannerDto,
  SaveCategoryDto,
  SaveProductDto,
  SaveProductNameDto,
  SaveSubcategoryDto,
  SaveFlashMessageDto,
  UpdateStoreSettingDto,
  UpdateAdminUserDto,
} from './admin.dto.js';
import { AdminService } from './admin.service.js';
import { ImageUploadService } from './image-upload.service.js';

const ADMIN = [AdminRole.ADMIN];
const PRODUCT_USER = [AdminRole.PRODUCT_USER, AdminRole.ADMIN];
const ADMIN_ONLY = [AdminRole.ADMIN];

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminController {
  constructor(
    private readonly admin: AdminService,
    private readonly imageUpload: ImageUploadService,
  ) {}

  @Get('products')
  listProducts() {
    return this.admin.listProducts();
  }

  @Post('products')
  @Roles(...PRODUCT_USER)
  createProduct(@Body() body: SaveProductDto) {
    return this.admin.createProduct(body);
  }

  @Patch('products/:id')
  @Roles(...PRODUCT_USER)
  updateProduct(@Param('id') id: string, @Body() body: SaveProductDto) {
    return this.admin.updateProduct(id, body);
  }

  @Patch('products/:id/name')
  @Roles(AdminRole.ADMIN, AdminRole.PRODUCT_NAME_EDITOR)
  updateProductName(@Param('id') id: string, @Body() body: SaveProductNameDto) {
    return this.admin.updateProductName(id, body.name);
  }

  @Delete('products/:id')
  @Roles(...ADMIN)
  deactivateProduct(@Param('id') id: string) {
    return this.admin.deactivateProduct(id);
  }

  @Get('categories')
  listCategories() {
    return this.admin.listCategories();
  }

  @Post('categories')
  @Roles(...ADMIN)
  createCategory(@Body() body: SaveCategoryDto) {
    return this.admin.createCategory(body);
  }

  @Patch('categories/:id')
  @Roles(...ADMIN)
  updateCategory(@Param('id') id: string, @Body() body: SaveCategoryDto) {
    return this.admin.updateCategory(id, body);
  }

  @Delete('categories/:id')
  @Roles(...ADMIN)
  deleteCategory(@Param('id') id: string) {
    return this.admin.deleteCategory(id);
  }

  @Post('categories/:id/subcategories')
  @Roles(...ADMIN)
  createSubcategory(
    @Param('id') categoryId: string,
    @Body() body: SaveSubcategoryDto,
  ) {
    return this.admin.createSubcategory(categoryId, body);
  }

  @Patch('subcategories/:id')
  @Roles(...ADMIN)
  updateSubcategory(@Param('id') id: string, @Body() body: SaveSubcategoryDto) {
    return this.admin.updateSubcategory(id, body);
  }

  @Delete('subcategories/:id')
  @Roles(...ADMIN)
  deleteSubcategory(@Param('id') id: string) {
    return this.admin.deleteSubcategory(id);
  }

  @Get('settings')
  @Roles(...ADMIN)
  getStoreSettings() {
    return this.admin.getStoreSettings();
  }

  @Patch('settings')
  @Roles(...ADMIN)
  updateStoreSettings(@Body() body: UpdateStoreSettingDto) {
    return this.admin.updateStoreSettings(body);
  }

  @Get('banners')
  listBanners() {
    return this.admin.listBanners();
  }

  @Post('banners')
  @Roles(...PRODUCT_USER)
  createBanner(@Body() body: SaveBannerDto) {
    return this.admin.createBanner(body);
  }

  @Patch('banners/:id')
  @Roles(...PRODUCT_USER)
  updateBanner(@Param('id') id: string, @Body() body: SaveBannerDto) {
    return this.admin.updateBanner(id, body);
  }

  @Delete('banners/:id')
  @Roles(...PRODUCT_USER)
  deactivateBanner(@Param('id') id: string) {
    return this.admin.deactivateBanner(id);
  }

  @Get('flash-messages')
  @Roles(...PRODUCT_USER)
  listFlashMessages() {
    return this.admin.listFlashMessages();
  }

  @Post('flash-messages')
  @Roles(...PRODUCT_USER)
  createFlashMessage(@Body() body: SaveFlashMessageDto) {
    return this.admin.createFlashMessage(body);
  }

  @Patch('flash-messages/:id')
  @Roles(...PRODUCT_USER)
  updateFlashMessage(@Param('id') id: string, @Body() body: SaveFlashMessageDto) {
    return this.admin.updateFlashMessage(id, body);
  }

  @Delete('flash-messages/:id')
  @Roles(...PRODUCT_USER)
  deleteFlashMessage(@Param('id') id: string) {
    return this.admin.deleteFlashMessage(id);
  }

  @Get('users')
  @Roles(...ADMIN)
  listUsers() {
    return this.admin.listUsers();
  }

  @Post('users')
  @Roles(...ADMIN)
  createUser(@Body() body: CreateAdminUserDto) {
    return this.admin.createUser(body);
  }

  @Patch('users/:id')
  @Roles(...ADMIN)
  updateUser(
    @Param('id') id: string,
    @Body() body: UpdateAdminUserDto,
    @CurrentAdmin() actor: AdminSession,
  ) {
    return this.admin.updateUser(id, body, actor.sub);
  }

  @Post('uploads/image')
  @Roles(...ADMIN)
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (_request, file, callback) => {
        if (
          !['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)
        ) {
          callback(
            new BadRequestException(
              'Only JPEG, PNG, and WebP images are supported',
            ),
            false,
          );
          return;
        }
        callback(null, true);
      },
    }),
  )
  uploadImage(@UploadedFile() file?: Express.Multer.File) {
    if (!file) throw new BadRequestException('Choose an image to upload');
    return this.imageUpload.upload(file.buffer);
  }
}
