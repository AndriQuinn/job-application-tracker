
import NextAuth from "next-auth"
import Google from "next-auth/providers/google"
import GitHub from "next-auth/providers/github"
import { createUser, isUserExist } from "./dal"

export const { handlers, signIn, signOut, auth } = NextAuth({

  providers: [
    Google({
      clientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      profile(profile) {

        return {
          id: 'google_'+profile.sub,
          user_id: 'google_'+profile.sub,
          name: profile.name,
          email: profile.email,
          first_name: profile.given_name,
          last_name: profile.family_name,
          avatar_url: profile.picture,
          provider: 'google',
        }
      }
    }),
    GitHub({
      clientId: process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
      profile(profile) {
        return {
          id: 'github_'+profile.id,
          user_id: 'github_'+profile.id,
          name: profile.name ?? profile.login,
          email: profile.email ?? "hidden",
          avatar_url: profile.avatar_url,
          provider: 'github',
        }
      }
    }),
  ],
  
  pages: {
    signIn: "/login",    
  },

  callbacks: {
    async jwt({token, user, account}) {
      
      if (user) {
        token.providerAccountId = account?.providerAccountId
        token.name = user!.name
        token.email = user!.email
        token.avatar_url = user.avatar_url
        token.provider = user!.provider
      }
        
      return token
    },

    async session({session, token}) {

      session.user.providerAccountId = token.providerAccountId
      session.user.name = token.name
      session.user.email = token.email
      session.user.avatar_url = token.avatar_url
      session.user.provider = token.provider

      return session
    },

    async signIn({ user }) {
      
      const userExist = await isUserExist(user.user_id, user.provider!)
      console.log("signIn user_id: ",user.user_id)
      console.log("signIn provider: ",user.provider)

      if (!userExist) {
        if (user.provider === 'google') {
           createUser({
            id: user.user_id,
            name: user.name,
            email: user.email,
            first_name: user.first_name,
            last_name: user.last_name,
            avatar_url: user.avatar_url,
            provider: user.provider,
          })
        }

        if (user.provider === 'github') {
          createUser({
            id: user.user_id,
            name: user.name,
            email: user.email,
            avatar_url: user.avatar_url,
            provider: user.provider,
          })
        }
      }

      return true
    }
  }
})
