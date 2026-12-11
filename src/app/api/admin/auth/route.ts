import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { signToken, COOKIE_NAME, COOKIE_MAX_AGE } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    // Email check — configurable via env var
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@alkota.co.uk';
    if (email.trim().toLowerCase() !== adminEmail.trim().toLowerCase()) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    let valid = false;

    // Path 1: plaintext env var (easy override without pre-hashing)
    const adminPasswordPlain = process.env.ADMIN_PASSWORD;
    if (adminPasswordPlain) {
      valid = password === adminPasswordPlain;
    } else {
      // Path 2: bcrypt hash comparison. There is deliberately no fallback
      // hash: the one that used to be here was committed to a public
      // repository alongside its plaintext password. Generate a new one with:
      //   node -e "console.log(require('bcryptjs').hashSync(process.argv[1],12))" 'your-password'
      const hash = process.env.ADMIN_PASSWORD_HASH;
      if (!hash) {
        console.error('ADMIN_PASSWORD_HASH is not set, so admin sign in is disabled.');
        return NextResponse.json(
          { error: 'Sign in is not configured. Please contact the site administrator.' },
          { status: 503 },
        );
      }
      valid = await bcrypt.compare(password, hash);
    }

    if (!valid) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    // Sign JWT and set httpOnly cookie
    const token = await signToken({ email, role: 'admin', iat: Date.now() });
    const response = NextResponse.json({ success: true });
    const isHttps =
      req.headers.get('x-forwarded-proto') === 'https' ||
      req.nextUrl.protocol === 'https:';

    response.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      secure: isHttps,
      sameSite: 'lax',
      maxAge: COOKIE_MAX_AGE,
      path: '/',
    });

    return response;
  } catch (err) {
    console.error('Auth error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
