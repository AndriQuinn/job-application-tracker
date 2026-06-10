import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { supabase } from '@/libs/supabase'

type AccountColumn = {
  id: string
  name: string
  email: string
  picture_url: string,
}

export async function GET(req: NextRequest) {
    
  const code = req.nextUrl.searchParams.get('code')

  // Exchange code for token
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded' 
    },
    body: new URLSearchParams({                           
      client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      code: code!,
      redirect_uri: 'http://localhost:3000/auth/callback/google',
      grant_type: 'authorization_code'                     // REQUIRED
    })
  })

  const { access_token } = await response.json()

  // Get user info
  const userRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { 
    headers: { Authorization: `Bearer ${access_token}` }
  })
  
  const user = await userRes.json()
  const { sub, name, email, picture } = user

  // Create JWT with user info
  const token = jwt.sign(
    { sub, name, email, picture },            // ← payload (user info)
    process.env.JWT_SECRET!,                  // ← secret key to sign it
    { expiresIn: '7d' }                       // ← expires in 7 days
  )

  AddNewAccount({ id: sub, name, email, picture_url: picture })

  const returnResponseObject = NextResponse.redirect(new URL('/dashboard', req.url))
  returnResponseObject.cookies.set('token', token, {
    httpOnly: true,
    secure: false,
    maxAge: 60 * 60 * 24 * 7
  })

  return returnResponseObject
}

async function AddNewAccount({ id, name, email, picture_url } : AccountColumn) {

  const { data: userExistData, error:userExistError } = await supabase
    .from('users')
    .select('id')
    .eq('id', ("google_"+id))
    .eq('provider','google')
    .single()

  if (!userExistData) {
    const { data, error } = await supabase
    .from('users')
    .insert({
      id: "google_"+id,
      name: name,
      email: email,
      picture_url: picture_url,
      provider: 'google'
    })

    if (error) console.log(error)
  }
}
