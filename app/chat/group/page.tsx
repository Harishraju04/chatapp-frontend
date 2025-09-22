"use client"
import DisplayGroups from "@/app/components/DisplayGroups";
import GroupsComponent from "@/app/components/GroupsComponent";

export default function GroupChat() {
    return (
        <div className="min-h-screen bg-black text-zinc-200">
            <div className="container mx-auto px-4 py-8">
                {/* Header */}
                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-bold text-white mb-2">Groups</h1>
                    <p className="text-zinc-400">Manage and create groups for team collaboration</p>
                </div>

                {/* Main Content Grid */}
                <div className="grid lg:grid-cols-2 gap-8">
                    {/* Create Group Section */}
                    <div className="bg-zinc-900 rounded-2xl shadow-md border border-zinc-800 p-6">
                        <GroupsComponent />
                    </div>

                    {/* Display Groups Section */}
                    <div className="bg-zinc-900 rounded-2xl shadow-md border border-zinc-800 p-6">
                        <DisplayGroups />
                    </div>
                </div>
            </div>
        </div>
    );
}
