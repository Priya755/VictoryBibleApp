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
- Search, cart persistence in local storage, quantity controls, and a checkout preview
- The checkout is a UI preview only; no payment is collected

The storefront reads its catalog and banners from the NestJS API. Visit `/admin` to sign in and manage banners, categories, subcategories, products, and staff accounts. `ADMIN` has full access; `PRODUCT_NAME_EDITOR` can view products and change product names only. Razorpay and Resend still need implementation before launch.
