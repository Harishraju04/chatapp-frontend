"use server"
import { getServerSession } from "next-auth";
import { authOptions } from "../lib/authOptions";
import { prisma } from "../lib/prisma";
import { ConversationType } from "@prisma/client";

export async function getGroups(){
    const session = await getServerSession(authOptions);
    if(!session){
        throw new Error("Unauthorized");
    }
    try{
        const groups = await prisma.conversation.findMany({
            where:{
                type:ConversationType.GROUP,
                participants:{
                    some:{userId:session.user.id}
                }
            },
            select:{
                name:true,
                id:true
            }
        })
        return groups;
    }
    catch(err){
        console.log(err);
    }
}