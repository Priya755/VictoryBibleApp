# Victory Bible Store

A responsive Next.js storefront prototype based on the provided design reference.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Current prototype

- Home page with an automatically rotating hero and category navigation
- Category pages for Bibles, Devotionals, Christian Books, Kids' Special, Gifts, and Frames
- Bible listings can be filtered by the Hardbinding and Soft binding subcategories
- A full `/shop` catalog page with category, price, and sort filters; category pages also filter by price and sort order
- Example product catalog in `lib/products.ts`
- Product cover images can be added under `public/products` and referenced by each product's optional `image` path; the existing illustrated covers remain as a fallback
- Search, cart persistence in local storage, quantity controls, and a checkout preview
- The checkout is a UI preview only; no payment is collected

The sample catalog is typed to make replacing it with PostgreSQL/Prisma-backed data straightforward. The NestJS API, database connection, Auth.js, Razorpay, Cloudinary, and Resend still need configuration and implementation before launch.
