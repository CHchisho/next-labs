import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { redirect } from "next/navigation";
import { getUserByUsername } from "@/models/userModel";
import type { TokenContent } from "hybrid-types/DBTypes";

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export async function login(formData: FormData) {
    const username = formData.get("username") as string;
    const password = formData.get("password") as string;

    const user = await getUserByUsername(username);

    if (!bcrypt.compareSync(password, user.password)) {
        throw new Error("Incorrect username/password");
    }

    if (!process.env.JWT_SECRET) {
        throw new Error("JWT secret not set");
    }

    const tokenContent: TokenContent = {
        user_id: user.user_id,
        level_name: user.level_name,
    };

    const session = jwt.sign(tokenContent, process.env.JWT_SECRET, {
        expiresIn: "7d",
    });

    const expires = new Date(Date.now() + SEVEN_DAYS_MS);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const cookieStore = cookies() as any;
    cookieStore.set("session", session, {
        expires,
        httpOnly: true,
    });
}

export async function logout() {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const cookieStore = cookies() as any;
    cookieStore.set("session", "", { expires: new Date(0) });
}

export async function getSession(): Promise<TokenContent | null> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const cookieStore = cookies() as any;
    const token = cookieStore.get("session")?.value;
    if (!token) return null;

    if (!process.env.JWT_SECRET) {
        throw new Error("JWT secret not set");
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET) as TokenContent;
        return decoded;
    } catch {
        return null;
    }
}

export async function updateSession(request: NextRequest) {
    const token = request.cookies.get("session")?.value;
    if (!token) {
        return NextResponse.next();
    }

    if (!process.env.JWT_SECRET) {
        throw new Error("JWT secret not set");
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET) as TokenContent;

        const newToken = jwt.sign(
            {
                user_id: decoded.user_id,
                level_name: decoded.level_name,
            },
            process.env.JWT_SECRET,
            { expiresIn: "7d" },
        );

        const res = NextResponse.next();
        res.cookies.set({
            name: "session",
            value: newToken,
            httpOnly: true,
            expires: new Date(Date.now() + SEVEN_DAYS_MS),
        });
        return res;
    } catch {
        const res = NextResponse.next();
        res.cookies.set({
            name: "session",
            value: "",
            httpOnly: true,
            expires: new Date(0),
        });
        return res;
    }
}

export async function requireAuth() {
    const session = await getSession();
    if (!session?.user_id) {
        redirect("/");
    }
}