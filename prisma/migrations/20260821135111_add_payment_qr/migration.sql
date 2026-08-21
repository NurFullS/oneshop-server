/*
  Warnings:

  - You are about to drop the column `cardNumber` on the `PaymentDetails` table. All the data in the column will be lost.

*/
-- AlterEnum
ALTER TYPE "public"."OrderStatus" ADD VALUE 'PAYMENT_REJECTED';

-- AlterTable
ALTER TABLE "public"."Order" ADD COLUMN     "paymentQrUrl" TEXT;

-- AlterTable
ALTER TABLE "public"."PaymentDetails" DROP COLUMN "cardNumber",
ADD COLUMN     "qrCodeUrl" TEXT;
