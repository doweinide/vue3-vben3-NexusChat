/*
  Warnings:

  - A unique constraint covering the columns `[sender_id,client_msg_id]` on the table `messages` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "messages" ADD COLUMN     "client_msg_id" VARCHAR(64);

-- CreateIndex
CREATE UNIQUE INDEX "uk_messages_sender_client_msg_id" ON "messages"("sender_id", "client_msg_id");
