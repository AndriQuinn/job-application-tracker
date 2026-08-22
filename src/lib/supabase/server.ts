// lib/supabase/server.ts

import 'server-only'

import { createServerClient } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { AppError } from '../errors'

export async function createSupabaseServerClient() {
  const cookieStore = await cookies()

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL! || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!) throw new AppError("Missing environment varialbe","UNKNOWN")

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cookiesToSet: { name: string; value: string; options?: object }[]) => {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          )
        }
      }
    }
  )
}

export function createSupabaseServerAdminClient() {

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL! || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!) throw new AppError("Missing environment varialbe","UNKNOWN")

  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    }
  )
}
