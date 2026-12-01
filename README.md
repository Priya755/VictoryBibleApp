# Victory Bible Store

A responsive Next.js storefront prototype based on the provided design reference.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Database and API foundation

The storefront remains a Next.js app, and the NestJS API is the only service that connects to PostgreSQL. Prisma is configured in the API; catalog and banner data still use the existing sample data until the next migration step.

Install Docker Desktop, then prepare the local database settings:

```bash
cp .env.example .env
cp api/.env.example api/.env
npm --prefix api install
npm run db:up
```

Edit `api/.env` and set a random `JWT_SECRET` (at least 32 characters), a private `BOOTSTRAP_ADMIN_EMAIL`, and a `BOOTSTRAP_ADMIN_PASSWORD` (at least 12 characters). Cloudinary credentials are needed only to upload new images from the admin screen. Never commit the `.env` files.

Create the schema and sample records:

```bash
npm run db:migrate
npm run db:seed
```

In separate terminals, start the API and storefront:

```bash
npm run api:dev
npm run dev
```

The API listens on [http://localhost:3001](http://localhost:3001). Its liveness and database readiness checks are at `/api/v1/health/live` and `/api/v1/health/ready`.

## Current prototype

- Home page with an automatically rotating hero and category navigation
- Category pages for Bibles, Devotionals, Christian Books, Kids' Special, Gifts, and Frames
- Bible listings can be filtered by the Hardbinding and Soft binding subcategories
- A full `/shop` catalog page with category, price, and sort filters; category pages also filter by price and sort order
- Example product catalog in `lib/products.ts`
- Product cover images can be added under `public/products` and referenced by each product's optional `image` path; the existing illustrated covers remain as a fallback
- Product cards and detail pages include image navigation when a product has multiple images
- Search, cart persistence in local storage, quantity controls, and a checkout preview
- WhatsApp chat links with a prefilled message on every page and the Contact Us page, configured in `lib/contact.ts`
- The checkout is a UI preview only; no payment is collected
- Customer accounts use a phone number and password or SMS code. Registration requires SMS verification; codes expire after five minutes. Phone numbers identify order history, while billing email addresses need not be unique.

The storefront reads its catalog and banners from the NestJS API. Visit `/admin` or use the Admin link in the footer to sign in and manage banners, categories, subcategories, products, and staff accounts. `ADMIN` has full access; `PRODUCT_NAME_EDITOR` can view products and change product names only. SMS requires Twilio configuration described in `api/README.md`. Real checkout, order import, Razorpay, and Resend still need implementation before launch.
