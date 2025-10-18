"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { signIn } from "@/lib/auth-client";
import { Loader2 } from "lucide-react";
import { Chrome, Facebook, Github, Apple, Mail } from "lucide-react";

export default function SignInPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [socialLoading, setSocialLoading] = useState("");
    const [error, setError] = useState("");
    const router = useRouter();
    const searchParams = useSearchParams();
    const redirect = searchParams.get("redirect") || "/dashboard";

    const handleSocialSignIn = async (provider: string) => {
        setSocialLoading(provider);
        setError("");

        try {
            const result = await signIn.social({
                provider: provider as any,
                callbackURL: redirect,
            });

            if (result.error) {
                setError(result.error.message || `Sign in with ${provider} failed`);
            }
        } catch (err) {
            setError(`An error occurred while signing in with ${provider}`);
        } finally {
            setSocialLoading("");
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        try {
            const result = await signIn.email({
                email,
                password,
                callbackURL: redirect,
            });

            if (result.error) {
                setError(result.error.message || "Sign in failed");
            } else {
                router.push(redirect);
            }
        } catch (err) {
            setError("An unexpected error occurred");
        } finally {
            setIsLoading(false);
        }
    };

    const socialProviders = [
        { id: "google", name: "Google", icon: Chrome, color: "bg-blue-600 hover:bg-blue-700" },
        { id: "apple", name: "Apple", icon: Apple, color: "bg-gray-900 hover:bg-gray-800" },
        { id: "microsoft", name: "Microsoft", icon: Mail, color: "bg-blue-500 hover:bg-blue-600" },
        { id: "facebook", name: "Facebook", icon: Facebook, color: "bg-blue-800 hover:bg-blue-900" },
        { id: "github", name: "GitHub", icon: Github, color: "bg-gray-800 hover:bg-gray-900" },
    ];

    return (
        <div className="min-h-screen flex items-center justify-center bg-background px-4">
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    <CardTitle className="text-2xl font-bold text-primary">Welcome to Legia.io</CardTitle>
                    <CardDescription>
                        Sign in to connect with professional architects, designers, and contractors
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* Social Sign In */}
                    <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                            {socialProviders.map((provider) => {
                                const Icon = provider.icon;
                                return (
                                    <Button
                                        key={provider.id}
                                        variant="outline"
                                        onClick={() => handleSocialSignIn(provider.id)}
                                        disabled={!!socialLoading}
                                        className="w-full"
                                    >
                                        {socialLoading === provider.id ? (
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        ) : (
                                            <Icon className="mr-2 h-4 w-4" />
                                        )}
                                        {provider.name}
                                    </Button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <Separator className="w-full" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-background px-2 text-muted-foreground">
                                Or continue with email
                            </span>
                        </div>
                    </div>

                    {/* Email Sign In */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {error && (
                            <Alert variant="destructive">
                                <AlertDescription>{error}</AlertDescription>
                            </Alert>
                        )}
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                disabled={isLoading}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <Input
                                id="password"
                                type="password"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                disabled={isLoading}
                            />
                        </div>
                        <div className="flex items-center justify-between">
                            <Link href="/forgot-password" className="text-sm text-primary hover:underline">
                                Forgot password?
                            </Link>
                        </div>
                        <Button type="submit" className="w-full" disabled={isLoading}>
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Signing in...
                                </>
                            ) : (
                                "Sign In"
                            )}
                        </Button>
                    </form>
                </CardContent>
                <CardFooter className="text-center">
                    <div className="space-y-2 w-full">
                        <p className="text-sm text-muted-foreground">
                            Don&apos;t have an account?{" "}
                            <Link href="/sign-up" className="font-medium text-primary hover:underline">
                                Sign up
                            </Link>
                        </p>
                        <p className="text-xs text-muted-foreground">
                            By signing in, you agree to our{" "}
                            <Link href="/terms" className="hover:underline">Terms of Service</Link>{" "}
                            and{" "}
                            <Link href="/privacy" className="hover:underline">Privacy Policy</Link>
                        </p>
                    </div>
                </CardFooter>
            </Card>
        </div>
    );
}