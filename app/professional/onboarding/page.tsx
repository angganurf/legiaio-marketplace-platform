"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/auth-client";
import { Loader2, Upload, CheckCircle, AlertCircle, User, Building, MapPin, Phone, FileText } from "lucide-react";

const onboardingSchema = z.object({
    companyName: z.string().min(2, "Company name must be at least 2 characters"),
    title: z.string().min(2, "Professional title is required"),
    description: z.string().min(50, "Description must be at least 50 characters"),
    location: z.string().min(2, "Location is required"),
    phone: z.string().min(10, "Valid phone number is required"),
    experience: z.number().min(0, "Experience must be a positive number"),
    services: z.array(z.string()).min(1, "At least one service is required"),
    portfolio: z.array(z.string()).optional(),
    documents: z.object({
        idCard: z.string().optional(),
        businessLicense: z.string().optional(),
        portfolio: z.string().optional(),
        certifications: z.string().optional(),
    }).optional(),
});

type OnboardingForm = z.infer<typeof onboardingSchema>;

const servicesList = [
    "Architecture Design",
    "Interior Design",
    "Construction",
    "Renovation",
    "Project Management",
    "3D Visualization",
    "Structural Engineering",
    "Landscape Design",
    "Urban Planning",
    "Furniture Design",
];

export default function ProfessionalOnboardingPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [currentStep, setCurrentStep] = useState(1);
    const [uploadedFiles, setUploadedFiles] = useState<Record<string, File | null>>({});
    const { user } = useAuth();
    const router = useRouter();

    const form = useForm<OnboardingForm>({
        resolver: zodResolver(onboardingSchema),
        defaultValues: {
            companyName: "",
            title: "",
            description: "",
            location: "",
            phone: "",
            experience: 0,
            services: [],
            portfolio: [],
            documents: {
                idCard: undefined,
                businessLicense: undefined,
                portfolio: undefined,
                certifications: undefined,
            },
        },
    });

    const handleFileUpload = async (field: string, file: File) => {
        setUploadedFiles(prev => ({ ...prev, [field]: file }));
        
        // Here you would upload to your storage service
        // For now, we'll just store the file name
        form.setValue(`documents.${field}`, file.name);
    };

    const onSubmit = async (data: OnboardingForm) => {
        if (!user) {
            return;
        }

        setIsLoading(true);

        try {
            // Create professional profile
            const response = await fetch('/api/professional/onboarding', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    ...data,
                    userId: user.id,
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to submit onboarding');
            }

            // Redirect to professional dashboard
            router.push('/professional/dashboard');
        } catch (error) {
            console.error('Onboarding error:', error);
            // Handle error appropriately
        } finally {
            setIsLoading(false);
        }
    };

    const nextStep = () => {
        if (currentStep < 3) {
            setCurrentStep(currentStep + 1);
        }
    };

    const prevStep = () => {
        if (currentStep > 1) {
            setCurrentStep(currentStep - 1);
        }
    };

    const toggleService = (service: string) => {
        const currentServices = form.getValues("services") || [];
        if (currentServices.includes(service)) {
            form.setValue("services", currentServices.filter(s => s !== service));
        } else {
            form.setValue("services", [...currentServices, service]);
        }
    };

    const steps = [
        { title: "Basic Information", icon: User },
        { title: "Services & Portfolio", icon: Building },
        { title: "KYC Verification", icon: FileText },
    ];

    return (
        <div className="min-h-screen bg-background px-4 py-8">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-primary mb-2">Professional Onboarding</h1>
                    <p className="text-muted-foreground">
                        Complete your professional profile and verify your identity to start accepting projects
                    </p>
                </div>

                {/* Progress Steps */}
                <div className="flex justify-between mb-8">
                    {steps.map((step, index) => {
                        const Icon = step.icon;
                        const isActive = index + 1 === currentStep;
                        const isCompleted = index + 1 < currentStep;
                        
                        return (
                            <div key={index} className="flex items-center flex-1">
                                <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                                    isActive ? 'border-primary bg-primary text-primary-foreground' : 
                                    isCompleted ? 'border-green-500 bg-green-500 text-white' : 
                                    'border-muted-foreground text-muted-foreground'
                                }`}>
                                    {isCompleted ? (
                                        <CheckCircle className="w-5 h-5" />
                                    ) : (
                                        <Icon className="w-5 h-5" />
                                    )}
                                </div>
                                <span className={`ml-2 text-sm ${
                                    isActive ? 'text-primary font-medium' : 
                                    isCompleted ? 'text-green-500' : 
                                    'text-muted-foreground'
                                }`}>
                                    {step.title}
                                </span>
                                {index < steps.length - 1 && (
                                    <div className={`flex-1 h-1 mx-4 ${
                                        isCompleted ? 'bg-green-500' : 'bg-muted'
                                    }`} />
                                )}
                            </div>
                        );
                    })}
                </div>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        {/* Step 1: Basic Information */}
                        {currentStep === 1 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Basic Information</CardTitle>
                                    <CardDescription>
                                        Tell us about yourself and your professional background
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <FormField
                                            control={form.control}
                                            name="companyName"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Company/Personal Name</FormLabel>
                                                    <FormControl>
                                                        <Input
                                                            placeholder="Your company or personal name"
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
                                            name="title"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Professional Title</FormLabel>
                                                    <FormControl>
                                                        <Input
                                                            placeholder="e.g., Senior Architect, Interior Designer"
                                                            {...field}
                                                            disabled={isLoading}
                                                        />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>

                                    <FormField
                                        control={form.control}
                                        name="description"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Professional Description</FormLabel>
                                                <FormControl>
                                                    <Textarea
                                                        placeholder="Describe your expertise, experience, and what makes you unique..."
                                                        className="min-h-[120px]"
                                                        {...field}
                                                        disabled={isLoading}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <FormField
                                            control={form.control}
                                            name="location"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Location</FormLabel>
                                                    <FormControl>
                                                        <Input
                                                            placeholder="City, Country"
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
                                            name="phone"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Phone Number</FormLabel>
                                                    <FormControl>
                                                        <Input
                                                            placeholder="+62 812 3456 7890"
                                                            {...field}
                                                            disabled={isLoading}
                                                        />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>

                                    <FormField
                                        control={form.control}
                                        name="experience"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Years of Experience</FormLabel>
                                                <FormControl>
                                                    <Input
                                                        type="number"
                                                        placeholder="0"
                                                        {...field}
                                                        onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                                                        disabled={isLoading}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </CardContent>
                            </Card>
                        )}

                        {/* Step 2: Services & Portfolio */}
                        {currentStep === 2 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Services & Portfolio</CardTitle>
                                    <CardDescription>
                                        Select the services you offer and showcase your work
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div>
                                        <Label className="text-base font-medium">Services You Offer</Label>
                                        <p className="text-sm text-muted-foreground mb-4">
                                            Select all services that apply to your business
                                        </p>
                                        <div className="flex flex-wrap gap-2">
                                            {servicesList.map((service) => {
                                                const isSelected = form.getValues("services")?.includes(service);
                                                return (
                                                    <Badge
                                                        key={service}
                                                        variant={isSelected ? "default" : "outline"}
                                                        className="cursor-pointer"
                                                        onClick={() => toggleService(service)}
                                                    >
                                                        {service}
                                                    </Badge>
                                                );
                                            })}
                                        </div>
                                        {form.formState.errors.services && (
                                            <p className="text-sm text-destructive mt-2">
                                                {form.formState.errors.services.message}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <Label className="text-base font-medium">Portfolio Upload</Label>
                                        <p className="text-sm text-muted-foreground mb-4">
                                            Upload your portfolio PDF or images (Max 10MB)
                                        </p>
                                        <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center">
                                            <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                                            <p className="text-sm text-muted-foreground mb-2">
                                                Drag and drop your portfolio here, or click to browse
                                            </p>
                                            <Input
                                                type="file"
                                                accept=".pdf,.jpg,.jpeg,.png"
                                                className="max-w-xs mx-auto"
                                                onChange={(e) => {
                                                    const file = e.target.files?.[0];
                                                    if (file) {
                                                        handleFileUpload("portfolio", file);
                                                    }
                                                }}
                                                disabled={isLoading}
                                            />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* Step 3: KYC Verification */}
                        {currentStep === 3 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>KYC Verification</CardTitle>
                                    <CardDescription>
                                        Verify your identity to build trust with clients and unlock premium features
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <Alert>
                                        <AlertCircle className="h-4 w-4" />
                                        <AlertDescription>
                                            Your documents are encrypted and securely stored. We only use them for identity verification purposes.
                                        </AlertDescription>
                                    </Alert>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <Label className="text-base font-medium">ID Card / Passport</Label>
                                            <p className="text-sm text-muted-foreground mb-2">
                                                Upload a clear photo of your government-issued ID
                                            </p>
                                            <Input
                                                type="file"
                                                accept="image/*,.pdf"
                                                onChange={(e) => {
                                                    const file = e.target.files?.[0];
                                                    if (file) {
                                                        handleFileUpload("idCard", file);
                                                    }
                                                }}
                                                disabled={isLoading}
                                            />
                                            {uploadedFiles.idCard && (
                                                <div className="flex items-center mt-2 text-sm text-green-600">
                                                    <CheckCircle className="w-4 h-4 mr-1" />
                                                    {uploadedFiles.idCard.name}
                                                </div>
                                            )}
                                        </div>

                                        <div>
                                            <Label className="text-base font-medium">Business License</Label>
                                            <p className="text-sm text-muted-foreground mb-2">
                                                Upload your business registration document
                                            </p>
                                            <Input
                                                type="file"
                                                accept="image/*,.pdf"
                                                onChange={(e) => {
                                                    const file = e.target.files?.[0];
                                                    if (file) {
                                                        handleFileUpload("businessLicense", file);
                                                    }
                                                }}
                                                disabled={isLoading}
                                            />
                                            {uploadedFiles.businessLicense && (
                                                <div className="flex items-center mt-2 text-sm text-green-600">
                                                    <CheckCircle className="w-4 h-4 mr-1" />
                                                    {uploadedFiles.businessLicense.name}
                                                </div>
                                            )}
                                        </div>

                                        <div>
                                            <Label className="text-base font-medium">Certifications (Optional)</Label>
                                            <p className="text-sm text-muted-foreground mb-2">
                                                Upload any professional certifications
                                            </p>
                                            <Input
                                                type="file"
                                                accept="image/*,.pdf"
                                                onChange={(e) => {
                                                    const file = e.target.files?.[0];
                                                    if (file) {
                                                        handleFileUpload("certifications", file);
                                                    }
                                                }}
                                                disabled={isLoading}
                                            />
                                            {uploadedFiles.certifications && (
                                                <div className="flex items-center mt-2 text-sm text-green-600">
                                                    <CheckCircle className="w-4 h-4 mr-1" />
                                                    {uploadedFiles.certifications.name}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* Navigation Buttons */}
                        <div className="flex justify-between mt-8">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={prevStep}
                                disabled={currentStep === 1 || isLoading}
                            >
                                Previous
                            </Button>

                            {currentStep < 3 ? (
                                <Button
                                    type="button"
                                    onClick={nextStep}
                                    disabled={isLoading}
                                >
                                    Next
                                </Button>
                            ) : (
                                <Button
                                    type="submit"
                                    disabled={isLoading || !uploadedFiles.idCard || !uploadedFiles.businessLicense}
                                >
                                    {isLoading ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Submitting...
                                        </>
                                    ) : (
                                        "Complete Onboarding"
                                    )}
                                </Button>
                            )}
                        </div>
                    </form>
                </Form>
            </div>
        </div>
    );
}