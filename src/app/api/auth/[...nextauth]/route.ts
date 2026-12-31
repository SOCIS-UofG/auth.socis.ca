import NextAuth from "next-auth";
import { signInOptions } from "@/server/credentials";

const handler = NextAuth(signInOptions);

export { handler as GET, handler as POST };
