CREATE TABLE IF NOT EXISTS "Bag" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "title" TEXT NOT NULL,
  "description" TEXT,
  "imageUrl" TEXT,
  "totalQuantity" INTEGER NOT NULL,
  "totalPriceIls" REAL NOT NULL,
  "minOrderQty" INTEGER NOT NULL DEFAULT 1,
  "status" TEXT NOT NULL DEFAULT 'OPEN',
  "createdAt" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL,
  "soldAt" TEXT
);

CREATE INDEX IF NOT EXISTS "Bag_status_createdAt_idx" ON "Bag"("status", "createdAt");

CREATE TABLE IF NOT EXISTS "Order" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "bagId" TEXT NOT NULL,
  "customerName" TEXT NOT NULL,
  "customerPhone" TEXT NOT NULL,
  "quantity" INTEGER NOT NULL,
  "note" TEXT,
  "createdAt" TEXT NOT NULL,
  FOREIGN KEY ("bagId") REFERENCES "Bag" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "Order_bagId_createdAt_idx" ON "Order"("bagId", "createdAt");

CREATE TABLE IF NOT EXISTS "UploadedImage" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "contentType" TEXT NOT NULL,
  "dataBase64" TEXT NOT NULL,
  "createdAt" TEXT NOT NULL
);
