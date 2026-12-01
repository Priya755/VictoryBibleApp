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

For uploads from the admin page, set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in `api/.env` using your Cloudinary account credentials, then restart the API. Uploads accept JPEG, PNG, and WebP files up to 5 MB. Without Cloudinary, product images can still be added using supported Google Drive or Dropbox links.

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

## Customer accounts and order history

Apply migrations with `npm run db:migrate` before starting the updated API. Configure `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_MESSAGING_SERVICE_SID` in `api/.env` to send SMS codes, and restart the API. Twilio requires an SMS-capable messaging service; check sender registration and messaging requirements for your destination countries. SMS may incur charges. Without this configuration, registration and SMS sign-in report that SMS is unavailable; existing customers can still sign in using a password.

Customers register by verifying their phone number with a six-digit SMS code that expires after five minutes. Numbers entered as ten digits or with a leading zero are treated as Indian numbers; other numbers require an international `+` country code. Accounts and history use the normalized international number. Codes are single-use, attempts and resend frequency are limited, and passwords are stored as bcrypt hashes. Customer sessions are separate from admin sessions. Protect the API with production-grade distributed rate limiting and Twilio fraud controls before launch.

Order history reads `CustomerOrder` records matching the signed-in customer's verified phone number. Billing email is stored on the order and is not unique. No existing purchases have been imported: an import process must normalize phone numbers in the same way, validate the source, and preserve the original order details. Checkout is still a preview and does not create orders or collect payment.
