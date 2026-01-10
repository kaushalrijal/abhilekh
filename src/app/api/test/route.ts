import { NextResponse } from "next/server"

export async function GET(request: Request) {

    console.log(request.headers.get("x-user-id"))
    // return the user to an error page with instructions
    return NextResponse.json({ message: "Hello" })
}