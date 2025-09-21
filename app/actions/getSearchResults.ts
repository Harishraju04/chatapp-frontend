
"use server"

import { prisma } from "../lib/prisma";


export async function getSearchResults(phone: string) {
  if (!phone || !phone.trim()) {
    throw new Error("Phone number is required");
  }

  try {
    const res = await prisma.user.findFirst({
      where: { 
        phone: phone 
      },
      select: { 
        id: true, 
        name: true 
      },
    });
    return res; // Will be null if no user found
  } catch (err) {
    console.error("Database error:", err);
    throw new Error("Database search failed");
  }
}