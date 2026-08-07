
'use client'

import { createContext, useState, useEffect, useContext, use } from "react"
import { createSupabaseClient } from "@/lib/supabase/client"
import { ProfileBarProps } from "@/types"
import { normalizeProfileInfo } from "@/lib/utils/helper"

type AuthContextType = {
    user: ProfileBarProps | undefined,
    setUser:  (user: ProfileBarProps | undefined) => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: {children: React.ReactNode}) {

    const [user, setUser] = useState<ProfileBarProps | undefined>(undefined)

    useEffect(() => {
        const supabase = createSupabaseClient()

        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            (event, session) => {
                console.log('Event: ', event)
                console.log('Session: ', session)
                setUser(normalizeProfileInfo(session?.user))
            }
        )

        return () => subscription.unsubscribe()
    }, [])

    return (
        <AuthContext.Provider value={{ user, setUser }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useUser() {
    const context = useContext(AuthContext)
    if (!context) throw new Error("Error in letter context")
    return context
}
