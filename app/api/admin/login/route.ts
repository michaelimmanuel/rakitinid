import { NextResponse } from 'next/server';
import { createSessionToken, safeEqual, SESSION_MAX_AGE } from '@/lib/auth';

export async function POST(req: Request) {
  const user = process.env.ADMIN_USERNAME;
  const pw = process.env.ADMIN_PASSWORD;
  if (!user || !pw) {
    return NextResponse.json({ error: 'Admin login is not configured' }, { status: 500 });
  }

  const { username, password } = await req.json().catch(() => ({}));

  if (typeof username === 'string' && typeof password === 'string' && safeEqual(username, user) && safeEqual(password, pw)) {
    const response = NextResponse.json({ message: 'Login successful' }, { status: 200 });
    response.cookies.set('token', createSessionToken(), {
      maxAge: SESSION_MAX_AGE,
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
    });
    return response;
  }

  return NextResponse.json({ error: 'Invalid username or password' }, { status: 401 });
}

// log out: the token is stateless, so clearing the cookie is all there is to it
export async function DELETE() {
  const response = NextResponse.json({ message: 'Logged out' }, { status: 200 });
  response.cookies.set('token', '', { maxAge: 0, path: '/' });
  return response;
}
