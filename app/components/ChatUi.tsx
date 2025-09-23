"use client";

import { getChatHistory } from "@/app/actions/getChatHistory";
import { saveMessageToDB } from "@/app/actions/saveMessageToDB";
import { useSocketStore } from "@/app/stores/useSocketStore";
import { useSession } from "next-auth/react";
import { useEffect, useState, useRef } from "react";
import { Send, MessageCircle } from "lucide-react";

type Message = {
  id: string;
  senderId: string;
  content: string;
  createdAt: string;
};

// Extended user type to include id
type ExtendedUser = {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
};

export default function ChatUi({
  conversationId,
  toid,
  toname
}: {
  conversationId: string;
  toid: string;
  fromid: string; // Keep for props interface even if unused
  toname: string;
}) {
  const { data: session } = useSession();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const { socket } = useSocketStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fixed: Use proper typing instead of 'any'
  const currentUserId = (session?.user as ExtendedUser)?.id;

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load history
  useEffect(() => {
    async function loadHistory() {
      if (!conversationId) return;
      try {
        const history = await getChatHistory(conversationId);
        if (history) {
          setMessages(history);
        }
      } catch (error) {
        console.error("Failed to load chat history:", error);
      } finally {
        setLoading(false);
      }
    }
    loadHistory();
  }, [conversationId]);

  // Listen for incoming messages
  useEffect(() => {
    if (!socket) return;

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setMessages((prev) => [
        ...prev,
        {
          id: Math.random().toString(),
          senderId: data.fromId,
          content: data.text,
          createdAt: new Date().toISOString(),
        },
      ]);
    };

    return () => {
      socket.onmessage = null;
    };
  }, [socket]);

  // Send message
  async function onclickHandler() {
    console.log("Send button clicked");
    console.log("Socket state:", socket?.readyState);
    console.log("Session:", session);

    if (!newMessage.trim()) return;

    const senderId = currentUserId;
    console.log("Sender ID:", senderId);

    if (!senderId) {
      console.error("No sender ID found");
      return;
    }

    const messageData = {
      type: "Direct",
      fromId: senderId,
      toId: toid,
      text: newMessage,
    };

    console.log("Sending message:", messageData);

    if (socket && socket.readyState === WebSocket.OPEN) {
      try {
        socket.send(JSON.stringify(messageData));
        console.log("Message sent successfully");
      } catch (error) {
        console.error("Error sending message:", error);
      }
    } else {
      console.error("WebSocket not ready. State:", socket?.readyState);
    }

    const content = newMessage;
    // save to DB
    await saveMessageToDB({ senderId, content, conversationId });

    // add locally
    setMessages((prev) => [
      ...prev,
      {
        id: Math.random().toString(),
        senderId: currentUserId,
        content: newMessage,
        createdAt: new Date().toISOString(),
      },
    ]);

    setNewMessage("");
  }

  // Handle Enter key press
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onclickHandler();
    }
  };

  const isMyMessage = (senderId: string) => {
    return senderId === currentUserId || senderId === "me";
  };

  return (
    <div className="flex flex-col h-screen bg-zinc-900">
      {/* Header */}
      <div className="bg-zinc-800 border-b border-zinc-700 px-6 py-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-zinc-700 rounded-full flex items-center justify-center">
            <span className="text-white font-semibold text-sm">
              {toname?.charAt(0)?.toUpperCase() || 'U'}
            </span>
          </div>
          <div>
            <h1 className="text-xl font-semibold text-white">{toname || 'Direct Chat'}</h1>
            <p className="text-sm text-zinc-400">Conversation ID: {conversationId}</p>
          </div>
        </div>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-zinc-900">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-400 mx-auto mb-2"></div>
              <p className="text-zinc-400">Loading chat...</p>
            </div>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <MessageCircle className="w-12 h-12 text-zinc-500 mx-auto mb-3" />
              <p className="text-zinc-300 text-lg">No messages yet</p>
              <p className="text-zinc-500 text-sm">Start the conversation!</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((m) => {
              const isMine = isMyMessage(m.senderId);
              return (
                <div
                  key={m.id}
                  className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                >
                  <div className="flex items-end gap-2 max-w-[70%]">
                    {!isMine && (
                      <div className="w-8 h-8 bg-zinc-600 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-white font-medium text-xs">
                          {toname?.charAt(0)?.toUpperCase() || 'U'}
                        </span>
                      </div>
                    )}
                    
                    <div className="flex flex-col">
                      <div
                        className={`px-4 py-3 rounded-2xl shadow-sm ${
                          isMine
                            ? 'bg-green-500 text-black rounded-br-md'
                            : 'bg-zinc-700 text-white rounded-bl-md'
                        }`}
                      >
                        <p className="text-sm leading-relaxed">{m.content}</p>
                      </div>
                      <div className={`flex ${isMine ? 'justify-end' : 'justify-start'} mt-1`}>
                        <span className="text-xs text-zinc-500 px-2">
                          {new Date(m.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                    </div>

                    {isMine && (
                      <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-white font-medium text-xs">
                          {session?.user?.name?.charAt(0)?.toUpperCase() || 'M'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="bg-zinc-800 border-t border-zinc-700 p-4">
        <div className="flex items-end gap-3 max-w-4xl mx-auto">
          <div className="flex-1 relative">
            <textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Type your message..."
              className="w-full px-4 py-3 pr-12 rounded-xl border border-zinc-600 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none resize-none transition-all duration-200 bg-zinc-700 focus:bg-zinc-600 text-white placeholder-zinc-400"
              rows={1}
              style={{
                minHeight: '48px',
                maxHeight: '120px',
                height: 'auto',
              }}
            />
          </div>
          
          <button
            onClick={onclickHandler}
            disabled={!newMessage.trim()}
            className={`p-3 rounded-xl transition-all duration-200 flex items-center justify-center ${
              newMessage.trim()
                ? 'bg-green-600 hover:bg-green-500 text-white shadow-md hover:shadow-lg'
                : 'bg-zinc-600 text-zinc-400 cursor-not-allowed'
            }`}
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
        
        <div className="text-center mt-2">
          <p className="text-xs text-zinc-500">
            Press Enter to send • Shift + Enter for new line
          </p>
        </div>
      </div>
    </div>
  );
}