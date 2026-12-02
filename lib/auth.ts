import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "./prisma";

const trustedOrigins = [
  process.env.BETTER_AUTH_URL,
  process.env.NEXT_PUBLIC_APP_URL,
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
  process.env.VERCEL_BRANCH_URL
    ? `https://${process.env.VERCEL_BRANCH_URL}`
    : undefined,
  process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : undefined,
].filter((origin): origin is string => {
  if (!origin) return false;
  try {
    new URL(origin);
    return true;
  } catch {
    return false;
  }
});

const isHttps =
  process.env.VERCEL === "1" ||
  Boolean(process.env.BETTER_AUTH_URL?.startsWith("https://"));

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  ...(trustedOrigins.length > 0 ? { trustedOrigins } : {}),

  advanced: {
    useSecureCookies: isHttps,
    defaultCookieAttributes: {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
    },
  },

  emailAndPassword: {
    enabled: true,
    disableSignUp: true, // accounts are created by the admin only
    minPasswordLength: 8,
    revokeSessionsOnPasswordReset: true,
    // invite links are reset-password tokens that live for 7 days
    resetPasswordTokenExpiresIn: 60 * 60 * 24 * 7,
    // We don't email the token. We store it so the admin can copy the invite link.
    sendResetPassword: async ({ user, token }) => {
      await prisma.user.update({
        where: { id: user.id },
        data: { inviteToken: token },
      });
    },
    onPasswordReset: async ({ user }) => {
      await prisma.user.update({
        where: { id: user.id },
        data: { inviteToken: null },
      });
    },
  },

  rateLimit: {
    enabled: true,
    window: 60,
    max: 60,
    customRules: {
      "/sign-in/email": { window: 60, max: 10 },
      "/reset-password": { window: 60, max: 5 },
    },
  },

  session: {
    expiresIn: 60 * 60 * 24 * 30, // 30 days
    updateAge: 60 * 60 * 24, // refreshed daily while they use the app
  },

  user: {
    additionalFields: {
      role: { type: "string", defaultValue: "MEMBER", input: false },
      phone: { type: "string", required: false },
      active: { type: "boolean", defaultValue: true, input: false },
    },
  },

  // Deactivated members can't log in
  databaseHooks: {
    session: {
      create: {
        before: async (session) => {
          const user = await prisma.user.findUnique({
            where: { id: session.userId },
            select: { active: true },
          });
          if (!user?.active) return false;
        },
      },
    },
  },

  plugins: [nextCookies()], // keep this last
});
