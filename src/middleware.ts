import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: {
    signIn: "/login"
  }
});

export const config = {
  matcher: ["/dashboard/:path*", "/expenses/:path*", "/budgets/:path*", "/categories/:path*", "/settings/:path*"]
};
