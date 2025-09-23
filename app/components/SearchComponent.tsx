"use client";

import { useState } from "react";
import { getSearchResults } from "../actions/getSearchResults";
import { getConversationId } from "../actions/getConversationId";
import { useSession } from "next-auth/react";
import ChatUi from "./ChatUi";

type UserType = {
  id: string;
  name: string;
} | null;

type ActiveChatType = {
  conversationId: string;
  toid: string;
  fromid: string;
  toname: string;
};

// Define a proper type for the session user
interface SessionUser {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
}

export default function SearchComponent() {
  const { data: session } = useSession();
  const [phone, setPhone] = useState("");
  const [user, setUser] = useState<UserType>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [activeChat, setActiveChat] = useState<ActiveChatType | null>(null);

  const handleSearch = async () => {
    setLoading(true);
    const res = await getSearchResults(phone);
    setUser(res);
    setLoading(false);
  };

  const handleStartChat = async () => {
    if (!user || !session?.user) return;
    
    const fromid = (session.user as SessionUser).id;
    const toid = user.id;
    const conversationId = await getConversationId(fromid, toid);
    const toname = user.name;

    setActiveChat({ conversationId, toid, fromid, toname });
  };

  const handleCloseChat = () => {
    setActiveChat(null);
  };

  return (
    <div className="min-h-screen bg-black text-zinc-50">
      <div className="flex h-screen">
        {/* Left Sidebar - Search Panel */}
        <div className={`${
          activeChat ? 'w-80' : 'w-full max-w-md mx-auto'
        } bg-zinc-950 border-r border-zinc-800 transition-all duration-300 ease-in-out`}>
          
          {/* Header */}
          <div className="p-6 border-b border-zinc-800 bg-zinc-900">
            <h1 className="text-2xl font-bold text-zinc-50 mb-2">
              Find Users
            </h1>
            <p className="text-zinc-500 text-sm">
              Search by phone number to start chatting
            </p>
          </div>

          {/* Search Form */}
          <div className="p-6">
            <div className="space-y-4">
              <div className="relative">
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter phone number..."
                  className="w-full px-4 py-3 bg-zinc-900 border border-zinc-700 rounded-lg text-zinc-50 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#004700] focus:border-transparent transition-all duration-200"
                />
                <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                  <svg className="w-5 h-5 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>
              
              <button 
                onClick={handleSearch} 
                disabled={loading || !phone.trim()}
                className="w-full px-4 py-3 bg-[#004700] hover:bg-[#004700]/80 disabled:bg-zinc-800 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
              >
                {loading ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Searching...</span>
                  </div>
                ) : (
                  "Search User"
                )}
              </button>
            </div>
          </div>

          {/* Search Results */}
          <div className="px-6">
            {user && (
              <div onClick={handleStartChat} className="bg-zinc-900 border hover:bg-zinc-800 cursor-pointer border-zinc-800 rounded-lg p-4 mb-4 animate-in fade-in duration-300">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-12 h-10 bg-[#004700] rounded-full flex items-center justify-center">
                    <span className="text-white font-semibold text-lg">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-zinc-50">
                      {user.name}
                    </h3>
                    
                  </div>
                </div>
                
              </div>
            )}

            {user === null && !loading && phone && (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-3-3v3m3 6l-3-3-3 3m12-6a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="text-zinc-500 font-medium">No user found</p>
                <p className="text-zinc-600 text-sm mt-1">Try a different phone number</p>
              </div>
            )}
          </div>

          {/* Active Chat Indicator */}
          {activeChat && (
            <div className="p-6 border-t border-zinc-800 mt-auto">
              <div className="bg-zinc-900 border border-[#004700] rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-zinc-50 font-medium">{activeChat.toname}</p>
                    <p className="text-[#004700] text-sm">Currently chatting</p>
                  </div>
                  <button 
                    onClick={handleCloseChat}
                    className="text-zinc-400 hover:text-zinc-50 transition-colors p-1"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Panel - Chat Area */}
        {activeChat ? (
          <div className="flex-1 bg-black">
            <ChatUi {...activeChat} />
          </div>
        ) : (
          <div className="flex-1 bg-black flex items-center justify-center">
            <div className="text-center">
              <div className="w-24 h-24 bg-zinc-900 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-12 h-12 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <h2 className="text-2xl font-semibold text-zinc-400 mb-2">
                Start a Conversation
              </h2>
              <p className="text-zinc-600 max-w-md">
                Search for a user and click &ldquo;Start Chat&rdquo; to begin your conversation
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}