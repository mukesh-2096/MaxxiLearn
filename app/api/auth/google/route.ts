import { NextRequest, NextResponse } from "next/server";
import { OAuth2Client } from "google-auth-library";
import { AUTH_COOKIE, createSessionToken } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";

const client = new OAuth2Client({
  clientId: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET
});

interface GoogleTokenPayload {
  email?: string;
  name?: string;
  picture?: string;
  email_verified?: boolean;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => null)) as { token?: string } | null;

    if (!body?.token) {
      return NextResponse.json(
        { error: "Google token is required" },
        { status: 400 }
      );
    }

    // Verify the token with Google
    let payload: GoogleTokenPayload;

    try {
      const ticket = await client.verifyIdToken({
        idToken: body.token,
        audience: process.env.GOOGLE_CLIENT_ID
      });

      const googlePayload = ticket.getPayload();
      if (!googlePayload) {
        return NextResponse.json(
          { error: "Invalid Google token" },
          { status: 401 }
        );
      }

      payload = googlePayload as GoogleTokenPayload;
    } catch (error) {
      console.error("Google token verification failed:", error);
      return NextResponse.json(
        { error: "Failed to verify Google token" },
        { status: 401 }
      );
    }

    if (!payload.email) {
      return NextResponse.json(
        { error: "Email not found in Google token" },
        { status: 400 }
      );
    }

    // Connect to database and find or create user
    await connectToDatabase();

    let user = await User.findOne({ email: payload.email });

    if (!user) {
      user = await User.create({
        name: payload.name || "Google User",
        dateOfBirth: new Date("2000-01-01"),
        email: payload.email,
        authProvider: "google",
        passwordHash: null
      });
    }

    // Create response and set cookie
    const response = NextResponse.json({ ok: true, userId: user._id });

    response.cookies.set(AUTH_COOKIE, createSessionToken(String(user._id), payload.email), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7
    });

    return response;
  } catch (error) {
    console.error("Google OAuth error:", error);
    return NextResponse.json(
      { error: "Google authentication failed" },
      { status: 500 }
    );
  }
}
