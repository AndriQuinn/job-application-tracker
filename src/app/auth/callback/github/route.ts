import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'

export async function GET(req: NextRequest) {
    
    const code = req.nextUrl.searchParams.get('code')

    // Exchange code for token
    const response = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { 
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded'  
      },
      body: new URLSearchParams({                            
        client_id: process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID!,
        client_secret: process.env.GITHUB_CLIENT_SECRET!,
        code: code!
      })
    })
  
    const { access_token } = await response.json()
  
    // Get user info
    const userRes = await fetch('https://api.github.com/user', {
      headers: { Authorization: `Bearer ${access_token}` }
    })
    
    const user = await userRes.json()

    const { id, name, login, avatar_url, email } = user

    // Create JWT with user info
    const token = jwt.sign(
      { id, name, login, avatar_url, email },  // ← payload (user info)
      process.env.JWT_SECRET!,                  // ← secret key to sign it
      { expiresIn: '7d' }                       // ← expires in 7 days
    )

    const returnResponseObject = NextResponse.redirect(new URL('/dashboard', req.url))

    returnResponseObject.cookies.set('token', token, {
      httpOnly: true,
      secure: false,
      maxAge: 60 * 60 * 24 * 7
    })

    return returnResponseObject
}
