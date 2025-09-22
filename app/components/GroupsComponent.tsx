"use client"
import { useState } from "react";
import { getSearchResults } from "../actions/getSearchResults";
import { createNewGroup } from "../actions/createNewGroup";

type UserType = {
  id: string;
  name: string;
} | null;

export default function GroupsComponent() {
    const [createGroup, setCreateGroup] = useState<boolean>(false);
    const [groupname, setGroupName] = useState<string>("");
    const [groupMembers, setGroupMembers] = useState<string[]>([]);
    const [phone, setPhone] = useState<string>("");
    const [searchResult, setSearchResult] = useState<UserType>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [searchLoading, setSearchLoading] = useState<boolean>(false);

    async function onclickhandler() {
        setCreateGroup(true);
    }

    async function addUser() {
        if (!searchResult?.id) return;
        if (groupMembers.includes(searchResult.id)) {
            alert("User already added to the group");
            return;
        }
        setGroupMembers(prev => [...prev, searchResult.id]);
        setSearchResult(null);
        setPhone("");
    }

    async function removeUser(userId: string) {
        setGroupMembers(prev => prev.filter(id => id !== userId));
    }

    async function createGroupHandler() {
        if (!groupname.trim()) {
            alert("Please enter a group name");
            return;
        }
        if (groupMembers.length === 0) {
            alert("Please add at least one member");
            return;
        }
        setLoading(true);
        try {
            await createNewGroup(groupname, groupMembers);
            setCreateGroup(false);
            setGroupName("");
            setGroupMembers([]);
            setPhone("");
            setSearchResult(null);
        } catch (error) {
            console.error("Failed to create group:", error);
            alert("Failed to create group. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    async function searchUser() {
        if (!phone.trim()) return;
        setSearchLoading(true);
        try {
            const res = await getSearchResults(phone);
            setSearchResult(res);
        } catch (error) {
            console.error("Search failed:", error);
        } finally {
            setSearchLoading(false);
        }
    }

    return (
        <div>
            {/* Header */}
            <div className="mb-6">
                <h2 className="text-xl font-semibold text-white mb-2">Create Group</h2>
                <p className="text-zinc-400 text-sm">Start a new group conversation</p>
            </div>

            {!createGroup ? (
                /* Create Group Button */
                <button 
                    onClick={onclickhandler}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    <span>Create New Group</span>
                </button>
            ) : (
                /* Create Group Form */
                <div className="space-y-6">
                    {/* Group Name Input */}
                    <div>
                        <label className="block text-sm font-medium text-zinc-300 mb-2">
                            Group Name *
                        </label>
                        <input 
                            value={groupname}
                            onChange={(e) => setGroupName(e.target.value)}
                            type="text" 
                            placeholder="Enter group name" 
                            className="w-full px-3 py-2 border border-zinc-700 bg-zinc-800 text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                        />
                    </div>

                    {/* User Search Section */}
                    <div>
                        <label className="block text-sm font-medium text-zinc-300 mb-2">
                            Add Members
                        </label>
                        <div className="flex space-x-2">
                            <input 
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                type="text" 
                                placeholder="Search by phone number"
                                className="flex-1 px-3 py-2 border border-zinc-700 bg-zinc-800 text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                            />
                            <button 
                                onClick={searchUser}
                                disabled={searchLoading || !phone.trim()}
                                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-zinc-600 text-white rounded-lg transition-colors duration-200"
                            >
                                {searchLoading ? (
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                ) : (
                                    "Search"
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Search Result */}
                    {searchResult && (
                        <div className="p-3 bg-blue-500/10 border border-blue-600 rounded-lg">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                    <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                                        <span className="text-white font-semibold text-sm">
                                            {searchResult.name.charAt(0).toUpperCase()}
                                        </span>
                                    </div>
                                    <span className="font-medium text-white">{searchResult.name}</span>
                                </div>
                                <button 
                                    onClick={addUser}
                                    className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded transition-colors"
                                >
                                    Add
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Selected Members */}
                    {groupMembers.length > 0 && (
                        <div>
                            <h4 className="text-sm font-medium text-zinc-300 mb-2">
                                Selected Members ({groupMembers.length})
                            </h4>
                            <div className="space-y-2 max-h-32 overflow-y-auto">
                                {groupMembers.map((memberId, index) => (
                                    <div key={memberId} className="flex items-center justify-between p-2 bg-zinc-800 rounded-lg">
                                        <span className="text-sm text-zinc-300">Member {index + 1}</span>
                                        <button 
                                            onClick={() => removeUser(memberId)}
                                            className="text-red-500 hover:text-red-600 text-sm"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex space-x-3 pt-4 border-t border-zinc-700">
                        <button 
                            onClick={() => {
                                setCreateGroup(false);
                                setGroupName("");
                                setGroupMembers([]);
                                setPhone("");
                                setSearchResult(null);
                            }}
                            className="flex-1 px-4 py-2 border border-zinc-700 text-zinc-300 rounded-lg hover:bg-zinc-800 transition-colors duration-200"
                        >
                            Cancel
                        </button>
                        <button 
                            onClick={createGroupHandler}
                            disabled={loading || !groupname.trim() || groupMembers.length === 0}
                            className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-zinc-600 text-white rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2"
                        >
                            {loading ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    <span>Creating...</span>
                                </>
                            ) : (
                                <>
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                    </svg>
                                    <span>Create Group</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
