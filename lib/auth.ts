import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { Google, Facebook, GitHub, MicrosoftEntraId, Apple } from "arctic";
import { db } from "@/db"; // your drizzle instance
import { account, session, user, verification } from "@/db/schema/auth";

// OAuth providers configuration
const google = new Google(
  process.env.GOOGLE_CLIENT_ID!,
  process.env.GOOGLE_CLIENT_SECRET!,
  `${process.env.BETTER_AUTH_URL}/api/auth/callback/google`
);

const facebook = new Facebook(
  process.env.FACEBOOK_CLIENT_ID!,
  process.env.FACEBOOK_CLIENT_SECRET!,
  `${process.env.BETTER_AUTH_URL}/api/auth/callback/facebook`
);

const github = new GitHub(
  process.env.GITHUB_CLIENT_ID!,
  process.env.GITHUB_CLIENT_SECRET!,
  `${process.env.BETTER_AUTH_URL}/api/auth/callback/github`
);

const microsoft = new MicrosoftEntraId(
  process.env.MICROSOFT_CLIENT_ID!,
  process.env.MICROSOFT_CLIENT_SECRET!,
  `${process.env.BETTER_AUTH_URL}/api/auth/callback/microsoft`,
  `${process.env.BETTER_AUTH_URL}/api/auth/callback/microsoft`
);

const apple = new Apple({
  clientId: process.env.APPLE_CLIENT_ID!,
  teamId: process.env.APPLE_TEAM_ID!,
  keyIdentifier: process.env.APPLE_KEY_IDENTIFIER!,
  privateKey: process.env.APPLE_PRIVATE_KEY!,
  redirectURI: `${process.env.BETTER_AUTH_URL}/api/auth/callback/apple`
});

export const auth = betterAuth({
    database: drizzleAdapter(db, {
        provider: "pg",
        schema: {
            user: user,
            account: account,
            session: session,
            verification: verification,
        }
    }),
    emailAndPassword: {
        enabled: true,
        requireEmailVerification: true,
    },
    socialProviders: {
        google: {
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        },
        facebook: {
            clientId: process.env.FACEBOOK_CLIENT_ID!,
            clientSecret: process.env.FACEBOOK_CLIENT_SECRET!,
        },
        github: {
            clientId: process.env.GITHUB_CLIENT_ID!,
            clientSecret: process.env.GITHUB_CLIENT_SECRET!,
        },
        microsoft: {
            clientId: process.env.MICROSOFT_CLIENT_ID!,
            clientSecret: process.env.MICROSOFT_CLIENT_SECRET!,
        },
        apple: {
            clientId: process.env.APPLE_CLIENT_ID!,
            teamId: process.env.APPLE_TEAM_ID!,
            keyIdentifier: process.env.APPLE_KEY_IDENTIFIER!,
            privateKey: process.env.APPLE_PRIVATE_KEY!,
        }
    },
    session: {
        expiresIn: 60 * 60 * 24 * 7, // 7 days
        updateAge: 60 * 60 * 24, // 1 day
        cookieCache: {
            enabled: true,
            maxAge: 5 * 60, // 5 minutes
        }
    },
    user: {
        additionalFields: {
            role: {
                type: "string",
                required: false,
                input: false,
                defaultValue: "client"
            },
            phone: {
                type: "string",
                required: false,
                input: false
            },
            bio: {
                type: "string",
                required: false,
                input: false
            },
            location: {
                type: "string",
                required: false,
                input: false
            },
            kycStatus: {
                type: "string",
                required: false,
                input: false,
                defaultValue: "not_started"
            },
            professionalData: {
                type: "json",
                required: false,
                input: false
            },
            settings: {
                type: "json",
                required: false,
                input: false,
                defaultValue: {}
            }
        }
    },
    account: {
        accountLinking: {
            enabled: true,
            trustedProviders: ["google", "apple", "microsoft", "facebook", "github"]
        }
    },
    hooks: {
        after: [
            {
                matcher: context => context.path === "/sign-up" || context.path === "/sign-in/social",
                handler: async (ctx) => {
                    // Set default role for new users
                    if (ctx.user && !ctx.user.role) {
                        await db.update(user)
                            .set({ role: "client" })
                            .where(user.id.equals(ctx.user.id));
                    }
                }
            }
        ]
    }
});

export type Session = typeof auth.$Infer.Session;
export type User = typeof auth.$Infer.User;