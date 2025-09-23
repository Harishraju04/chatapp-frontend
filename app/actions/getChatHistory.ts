"use server"
import { prisma } from "../lib/prisma";

export async function getChatHistory(conversationId:string){

    if(!conversationId){
        throw new Error("Invalid conversationId");
    }

    try{
        const messages = await prisma.message.findMany({
            where:{conversationId:conversationId},
            select:{
                id:true,
                senderId:true,
                content:true,
                createdAt:true
            },
            orderBy: {createdAt:"asc"}
        })
        return messages.map(message => ({
            ...message,
            createdAt: message.createdAt.toISOString()
        }));
    }
    catch(err){
        console.log(err);
        throw new Error("Cannot fetch messages");
    }

}