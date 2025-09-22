import { prisma } from "../lib/prisma";

export async function handleGroupChats(conversationId:string,fromId:string,text:string){
    if(!conversationId){
        throw new Error("No conversationId found");
    }
    if(!fromId){
        throw new Error("need senderid");
    }
    try{
        const res = await prisma.message.create({
            data:{
                conversationId:conversationId,
                content:text,
                senderId:fromId
            }
        })
        return res;
    }
    catch(err){
        console.log(err);
    }
}