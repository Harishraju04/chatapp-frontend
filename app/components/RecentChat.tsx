"use client"
import { useEffect, useState } from "react";
import { getRecentChats } from "../actions/getRecentChats";
import { useSession } from "next-auth/react";
import { MessageCircle, Users, Clock, User, Loader2 } from "lucide-react";

// Types based on your Prisma schema
interface User {
    id: string;
    name: string;
    profileImage?: string;
}

interface Participant {
    user: User;
}

interface Message {
    id: string;
    senderId: string;
    content: string;
    createdAt: Date;
}

interface Conversation {
    id: string;
    type: 'DIRECT' | 'GROUP';
    name?: string;
    participants: Participant[];
    messages: Message[];
    createdAt: Date;
}

type ActiveChatType = {
    conversationId: string;
    toid: string;
    fromid: string;
    toname: string;
};

interface RecentChatProps {
    onChatSelect: (chatData: ActiveChatType) => void;
}

export default function RecentChat({ onChatSelect }: RecentChatProps) {
    const { data: session } = useSession();
    const [recent, setRecent] = useState<Conversation[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string>("");

    const userId = session?.user?.id;

    useEffect(() => {
        if (userId) {
            fetchRecentChats();
        }
    }, [userId]);

    async function fetchRecentChats() {
        if (!userId) return;
        
        try {
            setLoading(true);
            setError("");
            const res = await getRecentChats(userId);
            setRecent(res);
        } catch (err) {
            console.error("Error fetching chats:", err);
            setError("Failed to load chats");
        } finally {
            setLoading(false);
        }
    }

    const formatTime = (timestamp: Date) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

        if (diffInHours < 1) {
            return "now";
        } else if (diffInHours < 24) {
            return `${Math.floor(diffInHours)}h`;
        } else {
            return date.toLocaleDateString();
        }
    };

    const getDisplayName = (conversation: Conversation) => {
        if (conversation.type === "GROUP") {
            return conversation.name || "Group Chat";
        }
        
        const otherUser = conversation.participants.find(p => p.user.id !== userId);
        return otherUser?.user.name || "Unknown User";
    };

    const getLastMessage = (conversation: Conversation) => {
        const lastMessage = conversation.messages[0];
        if (!lastMessage) return "No messages yet";
        
        const isOwnMessage = lastMessage.senderId === userId;
        const prefix = isOwnMessage ? "You: " : "";
        
        const content = lastMessage.content.length > 50 
            ? lastMessage.content.substring(0, 50) + "..."
            : lastMessage.content;
        
        return prefix + content;
    };

    const getAvatarContent = (conversation: Conversation) => {
        if (conversation.type === "GROUP") {
            return <Users className="w-5 h-5" />;
        }
        
        const otherUser = conversation.participants.find(p => p.user.id !== userId);
        if (otherUser?.user.profileImage) {
            return (
                <img 
                    src={otherUser.user.profileImage} 
                    alt={otherUser.user.name}
                    className="w-full h-full object-cover"
                />
            );
        }
        
        return otherUser?.user.name?.charAt(0).toUpperCase() || <User className="w-5 h-5" />;
    };

    const handleChatClick = (conversation: Conversation) => {
        if (!userId) return;

        const otherUser = conversation.participants.find(p => p.user.id !== userId);
        if (!otherUser) return;

        const chatData: ActiveChatType = {
            conversationId: conversation.id,
            fromid: userId,
            toid: otherUser.user.id,
            toname: otherUser.user.name,
        };

        onChatSelect(chatData);
    };

    // Loading state
    if (loading) {
        return (
            <div className="bg-zinc-950 border-zinc-800">
                <div className="p-4 border-b border-zinc-800">
                    <div className="flex items-center space-x-2">
                        <MessageCircle className="w-5 h-5 text-[#004700]" />
                        <h2 className="text-lg font-semibold text-zinc-50">Recent Chats</h2>
                    </div>
                </div>
                <div className="p-4 space-y-4">
                    <div className="flex items-center justify-center py-8">
                        <Loader2 className="w-6 h-6 animate-spin text-[#004700]" />
                        <span className="ml-2 text-zinc-400">Loading chats...</span>
                    </div>
                </div>
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div className="bg-zinc-950 border-zinc-800">
                <div className="p-4 border-b border-zinc-800">
                    <div className="flex items-center space-x-2">
                        <MessageCircle className="w-5 h-5 text-[#004700]" />
                        <h2 className="text-lg font-semibold text-zinc-50">Recent Chats</h2>
                    </div>
                </div>
                <div className="p-4">
                    <div className="text-center py-8">
                        <div className="text-red-500 mb-2 text-2xl">⚠️</div>
                        <p className="text-zinc-400 mb-4">{error}</p>
                        <button
                            onClick={fetchRecentChats}
                            className="px-4 py-2 bg-[#004700] text-white rounded-lg hover:bg-[#004700]/80 transition-colors"
                        >
                            Try Again
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-zinc-950 border-zinc-800">
            {/* Header */}
            <div className="p-4 border-b border-zinc-800 bg-zinc-900">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                        <MessageCircle className="w-5 h-5 text-[#004700]" />
                        <h2 className="text-lg font-semibold text-zinc-50">Recent Chats</h2>
                    </div>
                    <button
                        onClick={fetchRecentChats}
                        disabled={loading}
                        className="text-[#004700] hover:text-[#004700]/80 text-sm font-medium"
                    >
                        Refresh
                    </button>
                </div>
            </div>

            {/* Chat List */}
            <div className="max-h-80 overflow-y-auto">
                {recent.length === 0 ? (
                    <div className="text-center py-8 text-zinc-500">
                        <MessageCircle className="w-8 h-8 mx-auto mb-3 text-zinc-600" />
                        <p className="text-sm font-medium mb-1">No recent chats</p>
                        <p className="text-xs">Start a conversation to see it here</p>
                    </div>
                ) : (
                    recent.map((conversation) => (
                        <div
                            key={conversation.id}
                            onClick={() => handleChatClick(conversation)}
                            className="flex items-center space-x-3 p-4 hover:bg-zinc-900 cursor-pointer border-b border-zinc-800 transition-colors last:border-b-0"
                        >
                            {/* Avatar */}
                            <div className="flex-shrink-0">
                                <div className="w-10 h-10 bg-[#004700] rounded-full flex items-center justify-center text-white font-semibold overflow-hidden">
                                    {getAvatarContent(conversation)}
                                </div>
                            </div>

                            {/* Chat Info */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-1">
                                    <h3 className="font-medium text-zinc-50 truncate">
                                        {getDisplayName(conversation)}
                                    </h3>
                                    <span className="text-xs text-zinc-500 flex items-center flex-shrink-0 ml-2">
                                        <Clock className="w-3 h-3 mr-1" />
                                        {formatTime(conversation.messages[0]?.createdAt || conversation.createdAt)}
                                    </span>
                                </div>
                                <p className="text-sm text-zinc-400 truncate">
                                    {getLastMessage(conversation)}
                                </p>
                                {conversation.type === "GROUP" && (
                                    <p className="text-xs text-zinc-500 mt-1">
                                        {conversation.participants.length} members
                                    </p>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}