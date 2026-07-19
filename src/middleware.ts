export { auth as middleware } from "@/lib/auth";

export const config = {
  matcher: ["/((?!login|register|api/auth|api/parse|_next/static|_next/image|favicon.ico).*)"],
};
