declare module "next-auth" {
    interface User { 
        id: string
        user_id: string
        name: string
        email: string
        first_name?: string
        last_name?: string
        avatar_url?: string | null
        provider: string | null
        password?: string | null 
    } 

    interface Session {
        user: {
            providerAccountId: string
            name: string
            email: string
            avatar_url: strign
            provider: string
        } & DefaultSession['user']
    }
}

declare module "next-auth/jwt" {
  interface JWT {
        providerAccountId: string
        name: string
        email: string
        avatar_url: strign
        provider: string
  }
}

export {}