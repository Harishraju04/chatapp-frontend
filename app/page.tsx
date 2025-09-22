"use client";

import { signIn, useSession } from "next-auth/react";
import { useEffect } from "react";
import SearchComponent from "./components/SearchComponent";
import { useSocketStore } from "./stores/useSocketStore";

import GroupsComponent from "./components/GroupsComponent";
import SideBar from "./components/SideBar";

export default function Home() {
  const { data: session, status } = useSession();
  const { socket, setSocket } = useSocketStore();

  // If user is not signed in, redirect to sign-in
  useEffect(() => {
    if (status === "unauthenticated") {
      signIn();
    }
  }, [status]);

  // Connect websocket once when session is ready
  useEffect(() => {
    if (!socket && (session as any)?.accessToken) {
      const ws = new WebSocket("ws://localhost:8080");
      setSocket(ws);

      ws.onopen = () => {
        console.log("✅ WebSocket connected");
        ws.send(JSON.stringify({ type: "Auth", token: (session as any).accessToken }));
      };
    }
  }, [socket, setSocket, (session as any)?.accessToken]);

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
