// Updated NextAuth configuration with fixes:

import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcrypt";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";
import { NextAuthOptions } from "next-auth";


const prisma = new PrismaClient();

// Use environment variable for JWT secret
const JWT_SECRET = process.env.JWT_SECRET || "harish2004";

// Extend NextAuth types
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
    };
    accessToken?: string;
  }
  
  interface User {
    id: string;
    name: string;
    email: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    userid?: string;
    accessToken?: string;
  }
}

export const authOptions: NextAuthOptions = {
    providers:[
        CredentialsProvider({
            name:"Credentials",
            credentials:{
                email:{label:"email", type:'text', placeholder:"JohnDoe@gmail.com"}, // Fixed typo
                password:{label:"password", type:"password"}
            },
            async authorize(credentials: Record<string, string> | undefined) {
                if(!credentials?.email || !credentials?.password) return null;
                
                const email = credentials.email;
                const password = credentials.password;
                
                try{
                    const res = await prisma.user.findFirst({
                        where: { email },
                        select: {
                            name:true,
                            id: true,
                            email: true,
                            password: true,
                        }
                    });

                    if(!res){
                        return null;
                    }

                    const check = await bcrypt.compare(password, res.password);
                    if(!check){
                        return null;
                    }
                    
                    return {
                        id: res.id.toString(), // Ensure it's a string
                        name: res.name,
                        email: res.email
                    }
                }
                catch(err){
                    console.log("Auth error:", err);
                    return null;
                }
            }
        })
    ],
    secret: process.env.NEXTAUTH_SECRET,
    callbacks: {
        jwt: async ({user, token}) => {
            if(user){
                // Use the same secret in both places
                token.userid = user.id
                token.name = user.name;
                token.email = user.email;
                token.accessToken = jwt.sign({userid: user.id}, JWT_SECRET);
                console.log("Created JWT with user data:", {id: user.id, name: user.name}); // Debug log
            }
            return token;
        },
        session: async ({session, token}) => {
            if(token){
                session.user.id = token.sub || token.userid || "";
                session.user.name = token.name || "";
                session.user.email = token.email || "";
                session.accessToken = token.accessToken;
                console.log("session created with user: ",session.user);
            }
            return session;
        }
    }
}