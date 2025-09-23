"use client";

import { signIn, useSession } from "next-auth/react";
import { useEffect } from "react";
import SearchComponent from "./components/SearchComponent";
import { useSocketStore } from "./stores/useSocketStore";
import SideBar from "./components/SideBar";

// Define the session type based on your auth configuration
interface CustomSession {
  user: {
    id: string;
    name: string;
    email: string;
  };
  accessToken?: string;
}

export default function Home() {
  const { data: session, status } = useSession();
  const { socket, setSocket } = useSocketStore();

  // Type-safe access to session
  const typedSession = session as CustomSession | null;
  const accessToken = typedSession?.accessToken;

  // If user is not signed in, redirect to sign-in
  useEffect(() => {
    if (status === "unauthenticated") {
      signIn();
    }
  }, [status]);

  // Connect websocket once when session is ready
  useEffect(() => {
    if (!socket && accessToken) {
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
      if(!backendUrl){
        throw new Error("BACKEND_URL environment variable is not set");
      }
      const ws = new WebSocket(backendUrl);
      setSocket(ws);

      ws.onopen = () => {
        console.log("✅ WebSocket connected");
        ws.send(JSON.stringify({ type: "Auth", token: accessToken }));
      };
    }
  }, [socket, setSocket, accessToken]);

  return (
    <div className="h-screen">
      <div className="flex h-full">
        <div className="w-15 bg-zinc-800">
          <SideBar />
        </div>
        <div className="flex-2">
          <SearchComponent />
        </div>
            
      </div>
    </div>
  );
}