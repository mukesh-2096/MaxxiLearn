import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { AUTH_COOKIE, createSessionToken } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";

type SignInBody = {
  name?: string;
  dateOfBirth?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SignInBody;
    const name = body.name?.trim();
    const dateOfBirth = body.dateOfBirth?.trim();
    const email = body.email?.trim();
    const password = body.password?.trim();
    const confirmPassword = body.confirmPassword?.trim();
    const passwordRule = /^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{6,}$/;

    if (!name || !dateOfBirth || !email || !password) {
      return NextResponse.json({ error: "name, date of birth, email, and password are required" }, { status: 400 });
    }

    if (!passwordRule.test(password)) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters with 1 uppercase letter and 1 special character" },
        { status: 400 }
      );
    }

    if (password !== confirmPassword) {
      return NextResponse.json({ error: "Password and confirm password do not match" }, { status: 400 });
    }

    const parsedDate = new Date(dateOfBirth);
    if (Number.isNaN(parsedDate.getTime())) {
      return NextResponse.json({ error: "Invalid date of birth" }, { status: 400 });
    }

    await connectToDatabase();

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const createdUser = await User.create({
      name,
      dateOfBirth: parsedDate,
      email: email.toLowerCase(),
      passwordHash,
      authProvider: "local"
    });

    const response = NextResponse.json({ ok: true });
    response.cookies.set(AUTH_COOKIE, createSessionToken(String(createdUser._id), email.toLowerCase()), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7
    });

    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not create account";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
