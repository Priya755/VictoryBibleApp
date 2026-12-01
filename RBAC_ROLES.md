# Role-Based Access Control (RBAC) Implementation

## Overview
The admin dashboard now supports two distinct user roles with different permission levels.

## Roles

### 1. ADMIN Role
**Full System Access** - Complete control over all features

**Permissions:**
- ✅ Manage Products (Create, Update, Delete)
- ✅ Manage Categories & Subcategories
- ✅ Manage Banners
- ✅ Manage Flash Messages
- ✅ Manage Admin Users (Create, Update, Deactivate)
- ✅ Configure Store Settings (Ticker Message)
- ✅ Upload Images

**Endpoints:**
- `POST /admin/users` - Create new admin users
- `GET /admin/users` - List admin users
- `PATCH /admin/users/:id` - Update admin user roles & status
- `GET /admin/categories` - List categories
- `POST /admin/categories` - Create category
- `PATCH /admin/categories/:id` - Update category
- `DELETE /admin/categories/:id` - Delete category
- `GET /admin/settings` - Get store settings
- `PATCH /admin/settings` - Update store settings

### 2. PRODUCT_USER Role
**Limited Product Management** - Can manage products, banners, and flash messages only

**Permissions:**
- ✅ Manage Products (Create, Update, Delete)
- ✅ Manage Banners (Create, Update, Delete)
- ✅ Manage Flash Messages (Create, Update, Delete)
- ❌ Cannot manage Categories
- ❌ Cannot manage Admin Users
- ❌ Cannot access Store Settings
- ❌ Cannot manage other users

**Endpoints:**
- `GET /admin/products` - List products
- `POST /admin/products` - Create product
- `PATCH /admin/products/:id` - Update product
- `DELETE /admin/products/:id` - Delete product
- `GET /admin/banners` - List banners
- `POST /admin/banners` - Create banner
- `PATCH /admin/banners/:id` - Update banner
- `DELETE /admin/banners/:id` - Delete banner
- `GET /admin/flash-messages` - List flash messages
- `POST /admin/flash-messages` - Create flash message
- `PATCH /admin/flash-messages/:id` - Update flash message
- `DELETE /admin/flash-messages/:id` - Delete flash message

## Flash Messages Feature

### What are Flash Messages?
Flash messages are temporary announcements/notifications that can be displayed on the storefront. They support:
- Custom message text
- Message type (info, warning, success, error)
- Active/Inactive status
- Sort order (for displaying multiple messages)
- Optional start and end dates for time-limited messages

### Flash Message API
```bash
# List all flash messages
GET /api/v1/admin/flash-messages

# Create a new flash message
POST /api/v1/admin/flash-messages
{
  "message": "Special sale this weekend!",
  "type": "warning",
  "isActive": true,
  "sortOrder": 1,
  "startDate": "2026-12-01T00:00:00Z",
  "endDate": "2026-12-03T23:59:59Z"
}

# Update a flash message
PATCH /api/v1/admin/flash-messages/:id
{
  "message": "Updated message text",
  "isActive": false
}

# Delete a flash message
DELETE /api/v1/admin/flash-messages/:id
```

## Implementation Details

### Database Schema
```prisma
enum AdminRole {
  ADMIN
  PRODUCT_USER
  PRODUCT_NAME_EDITOR  // Legacy - kept for backward compatibility
}

model FlashMessage {
  id        String   @id @default(cuid())
  message   String
  type      String   @default("info")
  isActive  Boolean  @default(true)
  sortOrder Int      @default(0)
  startDate DateTime?
  endDate   DateTime?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

### Backend Protection
- Role validation at controller level using `@Roles()` decorator
- Role guards enforce access control before handlers execute
- API returns 403 Forbidden for unauthorized access attempts

### Frontend UI
- Admin dashboard conditionally loads features based on user role
- Tab visibility controlled by role permissions
- PRODUCT_USER role sees: Products, Banners, Flash Messages tabs only
- ADMIN role sees: All tabs including Categories, Settings, Users

## Migration Path from Legacy Roles

For users previously with `PRODUCT_NAME_EDITOR` role:
- Automatically converted to `PRODUCT_USER` on next database update
- Full compatibility maintained - no data loss
- Both roles have identical permissions (product editing, banner management, flash messages)

## Creating Admin Users

```bash
POST /api/v1/admin/users
{
  "email": "product-manager@example.com",
  "password": "SecurePassword123!",
  "role": "PRODUCT_USER"
}
```

## Security Considerations

1. **Role Enforcement**: Every endpoint validates user role before processing
2. **API-Level Control**: Frontend cannot bypass backend permission checks
3. **Audit Trail**: User actions should be logged (future enhancement)
4. **Password Policy**: Admin users require minimum 12-character passwords
5. **User Deactivation**: Admins can deactivate other users instead of deletion (data preservation)

## Testing the Roles

### As ADMIN:
1. Log in with admin account
2. Navigate to admin panel at `/admin`
3. All tabs should be visible and functional

### As PRODUCT_USER:
1. Create account with PRODUCT_USER role (via ADMIN)
2. Log in with product user account
3. Only see: Products, Banners, Flash Messages tabs
4. Cannot access: Categories, Users, Settings tabs
5. Attempting to access restricted endpoints returns 403 Forbidden

## Future Enhancements

- [ ] Add more granular roles (e.g., CONTENT_MANAGER, ANALYTICS_VIEWER)
- [ ] Implement action audit logging
- [ ] Add permission-per-action system
- [ ] Create role templates for common use cases
- [ ] Add team/workspace support
