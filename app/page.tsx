"use client";

import { signIn, useSession } from "next-auth/react";
import { useEffect } from "react";
import SearchComponent from "./components/SearchComponent";
import { useSocketStore } from "./stores/useSocketStore";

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
    <div>
      <h1>Home page</h1>
      <SearchComponent />
    </div>
  );
}
