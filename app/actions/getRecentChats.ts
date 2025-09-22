"use server"
import { prisma } from "../lib/prisma";

export async function getRecentChats(userId: string) {
    try {
        const recent = await prisma.conversation.findMany({
            where: {
                participants: {
                    some: { userId: userId }
                }
            },
            include: {
                participants: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                profileImage: true,
                            }
                        }
                    }
                },
                messages: {
                    where: { isDeleted: false },
                    orderBy: { createdAt: "desc" },
                    take: 1,
                    select: {
                        id: true,
                        senderId: true,
                        content: true,
                        createdAt: true,
                    }
                }
            },
            orderBy: {
                createdAt: "desc"
            }
        });
        
        return recent;
    } catch (err) {
        console.error("Error fetching recent chats:", err);
        throw new Error("Unable to fetch data");
    }
}