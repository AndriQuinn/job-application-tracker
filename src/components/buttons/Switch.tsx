
'use client'

import "@/app/globals.css";
import { useState } from "react";

export default function Switch() {

    const [enabled, setEnabled] = useState<boolean>(true)

    return (
        <button
            onClick={() => setEnabled(prev => !prev)}
            className={`w-10 h-5 rounded-full transition-colors ${
                enabled ? "bg-blue-500" : "bg-gray-300"
            }`}
            >
            <div className={`w-4 h-4 bg-white rounded-full shadow transition-transform ${
                enabled ? "translate-x-5" : "translate-x-1"
            }`}/>
        </button>
    )
}