"use server"
import { getServerSession } from "next-auth";
import { prisma } from "../lib/prisma";
import { authOptions } from "../lib/authOptions";
import { Role } from "@prisma/client";  // ⬅️ import enum from Prisma

export async function createNewGroup(name: string, members: string[]) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return { error: "Unauthorized" };
  }

  const createdBy = session.user.id;
  if (!name.trim()) {
    throw new Error("Group needs a name");
  }
  if (members.length === 0) {
    throw new Error("Need to add at least one member in the group");
  }

  try {
    const uniqueKey = `group_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const res = await prisma.conversation.create({
      data: {
        name,
        type: "GROUP",
        createdBy,
        uniqueKey,
        participants: {
          create: [
            {
              userId: createdBy,
              role: Role.ADMIN, // ✅ use enum
            },
            ...members
              .filter((id) => id !== createdBy)
              .map((memberId) => ({
                userId: memberId,
                role: Role.MEMBER, // ✅ use enum
              })),
          ],
        },
      },
    });

    return {
      success: true,
      group: res,
      message: "Group created successfully",
    };
  } catch (err) {
    console.error(err);
    throw new Error("Failed to create group");
  }
}
