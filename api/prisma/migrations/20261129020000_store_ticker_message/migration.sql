CREATE TABLE "StoreSetting" (
    "id" TEXT NOT NULL DEFAULT 'storefront',
    "tickerMessage" TEXT NOT NULL DEFAULT 'Welcome to Victory Bible Store',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StoreSetting_pkey" PRIMARY KEY ("id")
);

INSERT INTO "StoreSetting" ("id", "tickerMessage", "updatedAt")
VALUES ('storefront', 'Welcome to Victory Bible Store', CURRENT_TIMESTAMP);
