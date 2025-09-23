"use client"
import { useEffect, useState } from "react"
import { getGroups } from "../actions/getGroups";
import { useRouter } from "next/navigation";

interface GroupType {
    name: string | null,
    id: string
}

export default function DisplayGroups() {
    const router = useRouter();
    const [groups, setGroups] = useState<GroupType[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    async function handleGroups() {
        try {
            const res = await getGroups();
            if (res) setGroups(res);
        } catch (error) {
            console.error("Failed to fetch groups:", error);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        handleGroups();
    }, []);

    return (
        <div>
            {/* Header */}
            <div className="mb-6">
                <h2 className="text-xl font-semibold text-white mb-2">Your Groups</h2>
                <p className="text-zinc-400 text-sm">Groups you&apos;re a member of</p>
            </div>

            {/* Loading State */}
            {loading && (
                <div className="flex items-center justify-center py-8">
                    <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                    <span className="ml-2 text-zinc-400">Loading groups...</span>
                </div>
            )}

            {/* Groups List */}
            {!loading && (
                <div className="space-y-3">
                    {groups.length === 0 ? (
                        <div className="text-center py-8 text-zinc-500">
                            <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-4">
                                <svg className="w-8 h-8 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0z" />
                                </svg>
                            </div>
                            <p className="font-medium">No groups yet</p>
                            <p className="text-sm mt-1 text-zinc-400">Create your first group to get started</p>
                        </div>
                    ) : (
                        groups.map((group) => (
                            <div onClick={()=>{
                                router.push(`/chat/group/${group.id}`)
                            }}
                                key={group.id} 
                                className="p-4 bg-zinc-800 border border-zinc-700 rounded-lg hover:bg-zinc-700 transition-colors cursor-pointer group"
                            >
                                <div className="flex items-center space-x-3">
                                    <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-400 rounded-lg flex items-center justify-center">
                                        <span className="text-white font-semibold text-sm">
                                            {group.name?.charAt(0).toUpperCase()}
                                        </span>
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="font-medium text-white group-hover:text-blue-400 transition-colors">
                                            {group.name}
                                        </h3>
                                        <p className="text-xs text-zinc-400">Click to open</p>
                                    </div>
                                    <div className="text-zinc-500 group-hover:text-blue-400">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}