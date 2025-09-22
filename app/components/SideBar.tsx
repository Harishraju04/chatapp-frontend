"use client"

import { useRouter } from "next/navigation"

export default function SideBar(){
    const router = useRouter();
    return <div className="h-full p-4 text-white">
      side bar

      <button onClick={()=>{
        router.push("/chat/group");
      }}
      >Groups</button>
    </div>
}