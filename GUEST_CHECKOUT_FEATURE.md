# Guest Checkout Feature - Implementation Summary

## Overview
The Guest Checkout feature enables users to place orders without signing in. All order details (customer info and items) are stored in the database for future reference and CRM integration.

## Endpoints

### 1. Create Guest Checkout Order
**POST** `/api/v1/orders/guest-checkout`

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "phoneNumber": "+1234567890",
  "address": "123 Main St",
  "city": "New York",
  "state": "NY",
  "pinCode": "10001",
  "items": [
    {
      "productId": "the-holy-bible",
      "quantity": 2,
      "price": 999
    }
  ]
}
```

**Response (201 Created):**
```json
{
  "id": "1af80b57-0e90-4a3f-9ade-dd947526c05f",
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "phoneNumber": "+1234567890",
  "address": "123 Main St",
  "city": "New York",
  "state": "NY",
  "pinCode": "10001",
  "totalAmount": 1998,
  "status": "pending",
  "createdAt": "2026-12-01T17:05:01.422Z"
}
```

### 2. Retrieve Guest Order
**GET** `/api/v1/orders/:orderId`

Returns the same response format as above.

## Database Schema

### GuestOrder Model
```prisma
model GuestOrder {
  id            String          @id
  firstName     String
  lastName      String
  email         String
  phoneNumber   String
  address       String
  city          String?
  state         String?
  pinCode       String?
  totalAmount   Int
  status        String          @default("pending")
  items         GuestOrderItem[]
  createdAt     DateTime        @default(now())
  updatedAt     DateTime        @updatedAt

  @@index([phoneNumber, createdAt])
  @@index([email, createdAt])
}

model GuestOrderItem {
  id        String     @id @default(cuid())
  orderId   String
  productId String
  quantity  Int
  price     Int
  order     GuestOrder @relation(fields: [orderId], references: [id], onDelete: Cascade)

  @@index([orderId])
}
```

## Key Features

1. **No Authentication Required**: Guest users can checkout without creating an account
2. **Complete Order Tracking**: All guest details are stored with the order
3. **Item Details**: Product ID, quantity, and unit price are saved for each item
4. **Total Calculation**: Backend calculates total amount from items
5. **Phone & Email Indexing**: Queries by phone or email are optimized for future integrations
6. **Automatic Timestamps**: Order creation and updates are tracked
7. **Status Management**: Orders start in "pending" status (can be updated later)

## Application Logic

### Guest Checkout Flow
1. User adds items to cart
2. User fills checkout form with guest details
3. Frontend sends POST request to `/api/v1/orders/guest-checkout`
4. Backend validates input and creates GuestOrder with items
5. Returns order ID and confirmation details
6. Frontend can optionally store order ID for reference

### Sign-In After Guest Checkout
When a user later signs in with the same phone number:
- System checks if phone exists in GuestOrder records
- Can display previous guest orders as "anonymous orders"
- Optionally link guest orders to new customer account

## Validation

**Input Validation** (via class-validator):
- `firstName`: Required string
- `lastName`: Required string
- `email`: Required valid email
- `phoneNumber`: Required string
- `address`: Required string
- `city`, `state`, `pinCode`: Optional strings
- `items`: Array of items with:
  - `productId`: Required string
  - `quantity`: Required number
  - `price`: Required number (in paise/cents)

## Status Codes

- **201**: Successfully created order
- **400**: Validation error (missing/invalid fields)
- **429**: Too many requests (rate limited)
- **500**: Server error

## Future Enhancements

1. **Payment Integration**: Link guest orders to Razorpay payments
2. **Email Notifications**: Send order confirmation email
3. **SMS Notifications**: Send order details via SMS
4. **Guest Login**: Allow guest orders to be tracked via email
5. **Order Status Updates**: Add webhooks for payment/shipment updates
6. **CRM Sync**: Export guest orders to external CRM systems
7. **Phone Number Linking**: Link guest orders when user signs up with same phone
8. **Guest Order History**: API to retrieve previous guest orders by email/phone

## Security Considerations

- Guest orders are stored with rate limiting (10 req/min per IP)
- Phone numbers and emails are indexed but not exposed in list endpoints
- Order IDs are UUIDs (not sequential, cannot be guessed)
- Validation ensures no invalid data enters the database
- Personal data follows privacy best practices

## Files Changed

- **Created**:
  - `api/src/orders/orders.controller.ts`
  - `api/src/orders/orders.service.ts`
  - `api/src/orders/orders.dto.ts`
  - `api/src/orders/orders.module.ts`
  - `api/prisma/migrations/20261201164654_add_guest_order_model/migration.sql`

- **Modified**:
  - `api/src/app.module.ts` (imported OrdersModule)
  - `api/prisma/schema.prisma` (added GuestOrder models)
