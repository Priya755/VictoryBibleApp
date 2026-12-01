-- CreateTable
CREATE TABLE "GuestOrder" (
    "id" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "city" TEXT,
    "state" TEXT,
    "pinCode" TEXT,
    "totalAmount" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GuestOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GuestOrderItem" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "price" INTEGER NOT NULL,

    CONSTRAINT "GuestOrderItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "GuestOrder_phoneNumber_createdAt_idx" ON "GuestOrder"("phoneNumber", "createdAt");

-- CreateIndex
CREATE INDEX "GuestOrder_email_createdAt_idx" ON "GuestOrder"("email", "createdAt");

-- CreateIndex
CREATE INDEX "GuestOrderItem_orderId_idx" ON "GuestOrderItem"("orderId");

-- AddForeignKey
ALTER TABLE "GuestOrderItem" ADD CONSTRAINT "GuestOrderItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "GuestOrder"("id") ON DELETE CASCADE ON UPDATE CASCADE;
