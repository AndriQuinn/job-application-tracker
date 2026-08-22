
'use client'

import { useRouter } from "next/navigation"
import IconComponent from "@/components/IconComponent."

export default function ErrorBoundary({
    error,
}: {
    error: Error & { digest?: string }
    reset: () => void
}) {

    console.log("Error: ",error)
    const router = useRouter()

    return (
        <div className="flex flex-col items-center justify-center min-h-screen gap-y-4 p-8 bg-slate-50">
            <IconComponent icon={"/paper-plane.svg"} size={50}/>
            <h1 className="font-bold text-3xl"> Application not found! </h1>
            <p className="text-md text-gray"> Sorry the content youre trying to view in currently unavailable </p>
            <a href="/dashboard" className="px-6 py-2 bg-gradient-blue text-white rounded-lg cursor-pointer font-semibold">
                Dashboard
            </a>
            <button onClick={() => router.back()} className="font-semibold cursor-pointer">
                Go back
            </button>   
        </div>
    )
}
