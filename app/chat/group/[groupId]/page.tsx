"use client";

import { getChatHistory } from "@/app/actions/getChatHistory";
import { getMembers } from "@/app/actions/getMembers";
import { saveMessageToDB } from "@/app/actions/saveMessageToDB";
import { useSocketStore } from "@/app/stores/useSocketStore";
import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type Message = {
  id: string;
  senderId: string;
  content: string;
  createdAt: string;
};

type Member = {
  userId: string;
  user?: {
    name: string;
    profileImage?: string;
  };
};

// Extended user type to include id
type ExtendedUser = {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
};

export default function GroupChatUi() {
  // ALL HOOKS MUST BE CALLED BEFORE ANY EARLY RETURNS
  const { data: session, status } = useSession();
  const params = useParams();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [members, setMembers] = useState<string[]>([]);
  const [memberDetails, setMemberDetails] = useState<Member[]>([]);
  const [sending, setSending] = useState<boolean>(false);
  const { socket } = useSocketStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const conversationId = params.groupId as string;
  // Fixed: Use proper typing instead of 'any'
  const currentUserId = (session?.user as ExtendedUser)?.id;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load members
  useEffect(() => {
    async function initMembers() {
      if (!conversationId) return;
      try {
        const res = await getMembers(conversationId);
        if (!res) return;
        setMembers(res.map((m) => m.userId));
        setMemberDetails(res);
      } catch (error) {
        console.error("Failed to load members:", error);
      }
    }
    initMembers();
  }, [conversationId]);

  // Load chat history
  useEffect(() => {
    async function loadHistory() {
      if (!conversationId) return;
      try {
        setLoading(true);
        const history = await getChatHistory(conversationId);
        if (history) setMessages(history);
      } catch (error) {
        console.error("Failed to load chat history:", error);
      } finally {
        setLoading(false);
      }
    }
    loadHistory();
  }, [conversationId]);

  // Socket message handler
  useEffect(() => {
    if (!socket || !conversationId) return;

    const handleMessage = (event: MessageEvent) => {
      try {
        const data = JSON.parse(event.data);
        if (data.groupId === conversationId) {
          setMessages((prev) => [
            ...prev,
            {
              id: data.id || Math.random().toString(),
              senderId: data.fromId,
              content: data.text,
              createdAt: data.createdAt || new Date().toISOString(),
            },
          ]);
        }
      } catch (error) {
        console.error("Error parsing socket message:", error);
      }
    };

    socket.onmessage = handleMessage;
    return () => {
      socket.onmessage = null;
    };
  }, [socket, conversationId]);

  // NOW WE CAN DO EARLY RETURNS AFTER ALL HOOKS
  if (status === "loading") {
    return (
      <div className="flex items-center justify-center h-screen bg-black">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="flex items-center justify-center h-screen bg-black">
        <p className="text-zinc-400">Please log in to access the chat</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-black">
        <p className="text-zinc-400">Loading chat...</p>
      </div>
    );
  }

  async function handleSendMessage() {
    if (!newMessage.trim() || sending || !currentUserId) return;
    
    setSending(true);
    const content = newMessage.trim();

    try {
      const messageData = {
        type: "Group",
        fromId: currentUserId,
        groupId: conversationId,
        text: content,
        members: members,
      };

      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify(messageData));
      }
      await saveMessageToDB({ senderId: currentUserId, content, conversationId });

      setMessages((prev) => [
        ...prev,
        {
          id: Math.random().toString(),
          senderId: currentUserId,
          content,
          createdAt: new Date().toISOString(),
        },
      ]);
      setNewMessage("");
    } catch (error) {
      console.error("Error sending message:", error);
    } finally {
      setSending(false);
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const isMyMessage = (senderId: string) => senderId === currentUserId;
  
  const getMemberName = (senderId: string) =>
    memberDetails.find((m) => m.userId === senderId)?.user?.name ||
    `User ${senderId.slice(-4)}`;

  return (
    <div className="flex flex-col h-screen bg-black text-zinc-100">
      {/* Header */}
      <div className="bg-zinc-900 border-b border-zinc-800 p-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-400 rounded-full flex items-center justify-center">
            <svg
              className="w-5 h-5 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
          </div>
          <div>
            <h2 className="font-semibold text-white">Group Chat</h2>
            <p className="text-sm text-zinc-400">{members.length} members</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-black">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-zinc-500">
            No messages yet. Start the conversation!
          </div>
        ) : (
          messages.map((msg) => {
            const mine = isMyMessage(msg.senderId);
            return (
              <div
                key={msg.id}
                className={`flex ${mine ? "justify-end" : "justify-start"}`}
              >
                <div className="flex items-end gap-2 max-w-[70%]">
                  {!mine && (
                    <div className="w-8 h-8 bg-zinc-700 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-white font-medium text-xs">
                        {getMemberName(msg.senderId).charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                  <div className="flex flex-col">
                    {!mine && (
                      <span className="text-xs text-zinc-400 px-3 mb-1">
                        {getMemberName(msg.senderId)}
                      </span>
                    )}
                    <div
                      className={`px-4 py-2 rounded-2xl ${
                        mine
                          ? "bg-blue-600 text-white rounded-br-md"
                          : "bg-zinc-800 text-zinc-100 rounded-bl-md"
                      }`}
                    >
                      <p className="text-sm">{msg.content}</p>
                    </div>
                    <span className="text-xs text-zinc-500 mt-1 px-2">
                      {new Date(msg.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  {mine && (
                    <div className="w-8 h-8 bg-blue-700 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-white font-medium text-xs">
                        {session?.user?.name?.charAt(0)?.toUpperCase() || "M"}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="bg-zinc-900 border-t border-zinc-800 p-4">
        <div className="flex items-end space-x-2">
          <textarea
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type a message..."
            className="flex-1 px-4 py-3 rounded-2xl bg-zinc-800 text-zinc-100 placeholder-zinc-500 focus:ring-2 focus:ring-blue-600 focus:outline-none resize-none max-h-32 min-h-[48px]"
            rows={1}
          />
          <button
            onClick={handleSendMessage}
            disabled={!newMessage.trim() || sending}
            className="p-3 bg-blue-600 hover:bg-blue-700 disabled:bg-zinc-700 rounded-full transition-colors duration-200 flex items-center justify-center"
          >
            {sending ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <svg
                className="w-5 h-5 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                />
              </svg>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}