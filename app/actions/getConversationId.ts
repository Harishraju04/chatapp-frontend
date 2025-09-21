"use server"

import { prisma } from "../lib/prisma";

export async function getConversationId(userid1:string,userid2:string){

    if(!userid1 || !userid2) throw new Error("both ther user ids required");

    try{
        const userids = [userid1,userid2].sort();
        const uniqueKey = `${userids[0]}_${userids[1]}`;
        let conversation = await prisma.conversation.findUnique({
            where:{
                uniqueKey:uniqueKey
            }
        })
        if(conversation){
            return conversation?.id;
        }
        conversation = await prisma.conversation.create({
            data:{
                type:"DIRECT",
                uniqueKey:uniqueKey,
                createdBy:userid1,
                participants:{
                    create:[
                        {userId:userid1,role:"MEMBER"},
                        {userId:userid2,role:"MEMBER"}
                    ]
                }
            }
        })
        return conversation.id;
    }
    catch(err){
        console.error("error creating or fetching conversation:",err);
        throw new Error("count not create or fetch conversation");
    }

}