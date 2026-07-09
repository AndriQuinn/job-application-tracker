
'use client'

import { createContext, useState, useEffect, useContext } from "react"
import { createSupabaseClient } from "@/lib/supabase/client"
import { User } from "@supabase/supabase-js"

type AuthContextType = {
    user: User | null,
    setUser:  (user: User | null) => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: {children: React.ReactNode}) {

    const [user, setUser] = useState<User | null>(null)

    useEffect(() => {
        const supabase = createSupabaseClient()

        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            (event, session) => {
                console.log('Triggered: ',event)
                console.log('Session: ',session?.user.user_metadata)
                setUser(session?.user ?? null)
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
