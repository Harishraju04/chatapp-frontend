"use server"
import { prisma } from "../lib/prisma";

export async function saveMessageToDB({
  senderId,
  content,
  conversationId,
}: {
  senderId: string;
  content: string;
  conversationId: string;
}) {
  if (!senderId || !content || !conversationId) {
    throw new Error("Missing required fields");
  }

  try {
    const res = await prisma.message.create({
      data: {
        senderId,
        content,
        conversationId,
      },
    });

    return res; // ✅ return saved message
  } catch (err) {
    console.error("DB error:", err);
    throw new Error("Cannot save the message to DB");
  }
}
