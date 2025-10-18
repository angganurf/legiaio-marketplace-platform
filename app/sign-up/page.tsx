"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { signUp } from "@/lib/auth-client";
import { Loader2, Eye, EyeOff, Building, User, Shield } from "lucide-react";
import { Chrome, Facebook, Github, Apple, Mail } from "lucide-react";

const signUpSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    role: z.enum(["client", "professional"], {
        required_error: "Please select an account type",
    }),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, "Password must contain at least one uppercase letter, one lowercase letter, and one number"),
    confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
});

type SignUpForm = z.infer<typeof signUpSchema>;

export default function SignUpPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [socialLoading, setSocialLoading] = useState("");
    const [error, setError] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const router = useRouter();

    const form = useForm<SignUpForm>({
        resolver: zodResolver(signUpSchema),
        defaultValues: {
            name: "",
            email: "",
            role: "client",
            password: "",
            confirmPassword: "",
        },
    });

    const handleSocialSignUp = async (provider: string) => {
        setSocialLoading(provider);
        setError("");

        try {
            const result = await signUp.social({
                provider: provider as any,
                callbackURL: "/onboarding",
            });

            if (result.error) {
                setError(result.error.message || `Sign up with ${provider} failed`);
            }
        } catch (err) {
            setError(`An error occurred while signing up with ${provider}`);
        } finally {
            setSocialLoading("");
        }
    };

    const onSubmit = async (data: SignUpForm) => {
        setIsLoading(true);
        setError("");

        try {
            const result = await signUp.email({
                email: data.email,
                password: data.password,
                name: data.name,
                // Pass additional fields including role
                data: {
                    role: data.role,
                },
                callbackURL: data.role === "professional" ? "/professional/onboarding" : "/dashboard",
            });

            if (result.error) {
                setError(result.error.message || "Sign up failed");
            } else {
                router.push(data.role === "professional" ? "/professional/onboarding" : "/dashboard");
            }
        } catch (err) {
            setError("An unexpected error occurred");
        } finally {
            setIsLoading(false);
        }
    };

    const socialProviders = [
        { id: "google", name: "Google", icon: Chrome },
        { id: "apple", name: "Apple", icon: Apple },
        { id: "microsoft", name: "Microsoft", icon: Mail },
        { id: "facebook", name: "Facebook", icon: Facebook },
        { id: "github", name: "GitHub", icon: Github },
    ];

    return (
        <div className="min-h-screen flex items-center justify-center bg-background px-4 py-8">
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    <CardTitle className="text-2xl font-bold text-primary">Join Legia.io</CardTitle>
                    <CardDescription>
                        Create an account to start your architectural journey
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* Social Sign Up */}
                    <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                            {socialProviders.map((provider) => {
                                const Icon = provider.icon;
                                return (
                                    <Button
                                        key={provider.id}
                                        variant="outline"
                                        onClick={() => handleSocialSignUp(provider.id)}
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

                    {/* Email Sign Up */}
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                            {error && (
                                <Alert variant="destructive">
                                    <AlertDescription>{error}</AlertDescription>
                                </Alert>
                            )}
                            
                            <FormField
                                control={form.control}
                                name="name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Full Name</FormLabel>
                                        <FormControl>
                                            <Input
                                                placeholder="Enter your full name"
                                                {...field}
                                                disabled={isLoading}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="email"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Email</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="email"
                                                placeholder="Enter your email"
                                                {...field}
                                                disabled={isLoading}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="role"
                                render={({ field }) => (
                                    <FormItem className="space-y-3">
                                        <FormLabel>Account Type</FormLabel>
                                        <FormControl>
                                            <RadioGroup
                                                onValueChange={field.onChange}
                                                defaultValue={field.value}
                                                className="flex flex-col space-y-2"
                                                disabled={isLoading}
                                            >
                                                <div className="flex items-center space-x-2">
                                                    <RadioGroupItem value="client" id="client" />
                                                    <Label htmlFor="client" className="flex items-center space-x-2 cursor-pointer">
                                                        <User className="h-4 w-4" />
                                                        <span>Client - Looking for professionals</span>
                                                    </Label>
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    <RadioGroupItem value="professional" id="professional" />
                                                    <Label htmlFor="professional" className="flex items-center space-x-2 cursor-pointer">
                                                        <Building className="h-4 w-4" />
                                                        <span>Professional - Offering services</span>
                                                    </Label>
                                                </div>
                                            </RadioGroup>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="password"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Password</FormLabel>
                                        <FormControl>
                                            <div className="relative">
                                                <Input
                                                    type={showPassword ? "text" : "password"}
                                                    placeholder="Create a strong password"
                                                    {...field}
                                                    disabled={isLoading}
                                                    className="pr-10"
                                                />
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    disabled={isLoading}
                                                >
                                                    {showPassword ? (
                                                        <EyeOff className="h-4 w-4" />
                                                    ) : (
                                                        <Eye className="h-4 w-4" />
                                                    )}
                                                </Button>
                                            </div>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="confirmPassword"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Confirm Password</FormLabel>
                                        <FormControl>
                                            <div className="relative">
                                                <Input
                                                    type={showConfirmPassword ? "text" : "password"}
                                                    placeholder="Confirm your password"
                                                    {...field}
                                                    disabled={isLoading}
                                                    className="pr-10"
                                                />
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                    disabled={isLoading}
                                                >
                                                    {showConfirmPassword ? (
                                                        <EyeOff className="h-4 w-4" />
                                                    ) : (
                                                        <Eye className="h-4 w-4" />
                                                    )}
                                                </Button>
                                            </div>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <Button type="submit" className="w-full" disabled={isLoading}>
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Creating account...
                                    </>
                                ) : (
                                    "Create Account"
                                )}
                            </Button>
                        </form>
                    </Form>
                </CardContent>
                <CardFooter className="text-center">
                    <div className="space-y-2 w-full">
                        <p className="text-sm text-muted-foreground">
                            Already have an account?{" "}
                            <Link href="/sign-in" className="font-medium text-primary hover:underline">
                                Sign in
                            </Link>
                        </p>
                        <p className="text-xs text-muted-foreground">
                            By creating an account, you agree to our{" "}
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