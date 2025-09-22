"use server"
import { prisma } from "../lib/prisma";

export async function getMembers(conversationId:string){
    if(!conversationId){
        throw new Error("need a conversationId");
    }
    try{
        const members = prisma.participant.findMany({
            where:{
                conversationId:conversationId
            },
            select:{
                userId:true
            }
        })
        return members;
    }
    catch(err){
        console.log(err);
    }
}