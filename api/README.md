# Victory Bible API

NestJS API that owns all PostgreSQL access. The Next.js storefront should use this API rather than connect to the database.

## Local development

From the repository root:

```bash
cp api/.env.example api/.env
npm --prefix api install
npm run db:up
```

Before the first start, set `JWT_SECRET` to a random value of at least 32 characters and set a private bootstrap admin email and password in `api/.env`. The bootstrap password must be at least 12 characters. Add Cloudinary credentials there to enable image uploads.

Run the first schema migration and sample data seed:

```bash
npm run db:migrate
npm run db:seed
```

In separate terminals, run `npm run api:dev` and `npm run dev`. The API generates the Prisma client before starting and listens on port `3001`.

- `GET /api/v1/health/live` checks that the API process is responding.
- `GET /api/v1/health/ready` checks PostgreSQL connectivity.
- Public catalog endpoints are under `/api/v1/catalog`.
- Admin sign-in is available at the Next.js `/admin` page; protected API endpoints are under `/api/v1/auth` and `/api/v1/admin`.
- The `ADMIN` role can manage banners, categories, subcategories, products, image uploads, and admin accounts. `PRODUCT_NAME_EDITOR` can view the admin product list and change product names only.

Images are stored by Cloudinary; the database stores only their secure URLs. Do not put live Cloudinary keys or admin passwords in source control.
