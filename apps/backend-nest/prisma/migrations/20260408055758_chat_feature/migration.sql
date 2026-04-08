-- CreateEnum
CREATE TYPE "ChatSender" AS ENUM ('me', 'other');

-- CreateTable
CREATE TABLE "chat_conversations" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "avatar" VARCHAR(500),
    "initial" VARCHAR(10),
    "online" BOOLEAN NOT NULL DEFAULT false,
    "unread" BOOLEAN NOT NULL DEFAULT false,
    "pinned" BOOLEAN NOT NULL DEFAULT false,
    "preview" VARCHAR(500) NOT NULL DEFAULT 'Start a conversation...',
    "last_message_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "chat_conversations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "chat_messages" (
    "id" TEXT NOT NULL,
    "conversation_id" TEXT NOT NULL,
    "sender" "ChatSender" NOT NULL,
    "text" TEXT,
    "image" VARCHAR(1000),
    "delivered" BOOLEAN NOT NULL DEFAULT true,
    "sent_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "chat_messages_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "idx_chat_conversations_last_message_at" ON "chat_conversations"("last_message_at" DESC);

-- CreateIndex
CREATE INDEX "idx_chat_conversations_created_at" ON "chat_conversations"("created_at" DESC);

-- CreateIndex
CREATE INDEX "idx_chat_messages_conversation_id" ON "chat_messages"("conversation_id");

-- CreateIndex
CREATE INDEX "idx_chat_messages_sent_at" ON "chat_messages"("sent_at" DESC);

-- AddForeignKey
ALTER TABLE "chat_messages" ADD CONSTRAINT "chat_messages_conversation_id_fkey" FOREIGN KEY ("conversation_id") REFERENCES "chat_conversations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
