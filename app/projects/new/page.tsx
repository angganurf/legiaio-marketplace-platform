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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/lib/auth-client";
import { 
    Upload, 
    X, 
    Calendar, 
    MapPin, 
    DollarSign, 
    Image as ImageIcon,
    Plus,
    Loader2,
    Sparkles,
    AlertCircle
} from "lucide-react";

const projectSchema = z.object({
    title: z.string().min(5, "Title must be at least 5 characters"),
    description: z.string().min(50, "Description must be at least 50 characters"),
    categoryId: z.string().min(1, "Please select a category"),
    budget: z.number().min(1000000, "Minimum budget is Rp 1,000,000"),
    location: z.string().min(2, "Location is required"),
    deadline: z.string().optional(),
    propertyType: z.string().optional(),
    roomType: z.string().optional(),
    style: z.string().optional(),
    requirements: z.array(z.string()).optional(),
    aiGenerated: z.boolean().default(false),
    aiPrompt: z.string().optional(),
});

type ProjectForm = z.infer<typeof projectSchema>;

const categories = [
    { id: "1", name: "Architecture Design" },
    { id: "2", name: "Interior Design" },
    { id: "3", name: "Construction" },
    { id: "4", name: "Renovation" },
    { id: "5", name: "Project Management" },
    { id: "6", name: "3D Visualization" },
    { id: "7", name: "Structural Engineering" },
    { id: "8", name: "Landscape Design" },
    { id: "9", name: "Urban Planning" },
    { id: "10", name: "Furniture Design" },
];

const propertyTypes = [
    "Residential",
    "Commercial", 
    "Office",
    "Retail",
    "Hospitality",
    "Industrial",
    "Educational",
    "Healthcare",
    "Public Space",
    "Other",
];

const roomTypes = [
    "Living Room",
    "Bedroom",
    "Kitchen",
    "Bathroom",
    "Office",
    "Retail Space",
    "Restaurant",
    "Entire Building",
    "Outdoor Space",
    "Multiple Rooms",
];

const styles = [
    "Modern",
    "Minimalist",
    "Traditional",
    "Industrial",
    "Scandinavian",
    "Contemporary",
    "Classic",
    "Tropical",
    "Art Deco",
    "Japanese",
];

const commonRequirements = [
    "3D Renderings",
    "Floor Plans",
    "Material Specifications",
    "Furniture Layout",
    "Lighting Design",
    "Budget Planning",
    "Permit Assistance",
    "Contractor Recommendations",
    "Sustainable Design",
    "Smart Home Integration",
];

export default function NewProjectPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [uploadedImages, setUploadedImages] = useState<File[]>([]);
    const [selectedRequirements, setSelectedRequirements] = useState<string[]>([]);
    const [budgetRange, setBudgetRange] = useState({ min: 1000000, max: 100000000 });
    const { user } = useAuth();
    const router = useRouter();

    const form = useForm<ProjectForm>({
        resolver: zodResolver(projectSchema),
        defaultValues: {
            title: "",
            description: "",
            categoryId: "",
            budget: 50000000,
            location: "",
            deadline: "",
            propertyType: "",
            roomType: "",
            style: "",
            requirements: [],
            aiGenerated: false,
            aiPrompt: "",
        },
    });

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        setUploadedImages(prev => [...prev, ...files]);
    };

    const removeImage = (index: number) => {
        setUploadedImages(prev => prev.filter((_, i) => i !== index));
    };

    const toggleRequirement = (requirement: string) => {
        setSelectedRequirements(prev => 
            prev.includes(requirement) 
                ? prev.filter(r => r !== requirement)
                : [...prev, requirement]
        );
    };

    const onSubmit = async (data: ProjectForm) => {
        if (!user) {
            return;
        }

        setIsLoading(true);

        try {
            // Create FormData for file uploads
            const formData = new FormData();
            
            // Add form fields
            Object.entries(data).forEach(([key, value]) => {
                if (Array.isArray(value)) {
                    formData.append(key, JSON.stringify(value));
                } else if (typeof value === 'boolean') {
                    formData.append(key, value.toString());
                } else if (value !== undefined && value !== null) {
                    formData.append(key, value.toString());
                }
            });

            // Add images
            uploadedImages.forEach((file, index) => {
                formData.append(`images[${index}]`, file);
            });

            // Add selected requirements
            formData.append('requirements', JSON.stringify(selectedRequirements));

            // Add client ID
            formData.append('clientId', user.id);

            const response = await fetch('/api/projects', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                throw new Error('Failed to create project');
            }

            const result = await response.json();

            // Redirect to project details or client dashboard
            router.push(`/client/dashboard?projectCreated=true`);
        } catch (error) {
            console.error('Project creation error:', error);
            // Handle error appropriately
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background">
            <div className="container mx-auto px-4 py-8 max-w-4xl">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold mb-2">Post New Project</h1>
                    <p className="text-muted-foreground">
                        Describe your project and connect with professional architects, designers, and contractors.
                    </p>
                </div>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                        {/* Basic Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Project Information</CardTitle>
                                <CardDescription>
                                    Provide the basic details about your project
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <FormField
                                    control={form.control}
                                    name="title"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Project Title</FormLabel>
                                            <FormControl>
                                                <Input
                                                    placeholder="e.g., Modern Office Interior Design"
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
                                    name="categoryId"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Category</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select a category" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {categories.map((category) => (
                                                        <SelectItem key={category.id} value={category.id}>
                                                            {category.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="description"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Project Description</FormLabel>
                                            <FormControl>
                                                <Textarea
                                                    placeholder="Describe your project in detail. Include information about your goals, preferences, timeline, and any specific requirements..."
                                                    className="min-h-[150px]"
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
                                        name="propertyType"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Property Type</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Select property type" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        {propertyTypes.map((type) => (
                                                            <SelectItem key={type} value={type}>
                                                                {type}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="roomType"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Room Type</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Select room type" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        {roomTypes.map((type) => (
                                                            <SelectItem key={type} value={type}>
                                                                {type}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <FormField
                                        control={form.control}
                                        name="style"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Preferred Style</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Select style" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        {styles.map((style) => (
                                                            <SelectItem key={style} value={style}>
                                                                {style}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="deadline"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Desired Deadline</FormLabel>
                                                <FormControl>
                                                    <Input
                                                        type="date"
                                                        {...field}
                                                        disabled={isLoading}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        {/* Location and Budget */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Location & Budget</CardTitle>
                                <CardDescription>
                                    Specify project location and budget range
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <FormField
                                    control={form.control}
                                    name="location"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Project Location</FormLabel>
                                            <FormControl>
                                                <Input
                                                    placeholder="e.g., Jakarta Selatan, Indonesia"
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
                                    name="budget"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Budget Range (IDR)</FormLabel>
                                            <FormControl>
                                                <div className="flex items-center gap-2">
                                                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                                                    <Input
                                                        type="number"
                                                        placeholder="50000000"
                                                        {...field}
                                                        onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                                                        disabled={isLoading}
                                                    />
                                                </div>
                                            </FormControl>
                                            <p className="text-sm text-muted-foreground">
                                                Set your approximate budget in Indonesian Rupiah
                                            </p>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>

                        {/* Requirements */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Project Requirements</CardTitle>
                                <CardDescription>
                                    Select specific services you need
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {commonRequirements.map((requirement) => (
                                        <div key={requirement} className="flex items-center space-x-2">
                                            <Checkbox
                                                id={requirement}
                                                checked={selectedRequirements.includes(requirement)}
                                                onCheckedChange={() => toggleRequirement(requirement)}
                                                disabled={isLoading}
                                            />
                                            <Label
                                                htmlFor={requirement}
                                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                            >
                                                {requirement}
                                            </Label>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Images */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Project Images & References</CardTitle>
                                <CardDescription>
                                    Upload images that help describe your project vision
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center">
                                        <ImageIcon className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                                        <p className="text-sm text-muted-foreground mb-2">
                                            Drag and drop images here, or click to browse
                                        </p>
                                        <Input
                                            type="file"
                                            accept="image/*"
                                            multiple
                                            className="max-w-xs mx-auto"
                                            onChange={handleImageUpload}
                                            disabled={isLoading}
                                        />
                                    </div>

                                    {uploadedImages.length > 0 && (
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                            {uploadedImages.map((file, index) => (
                                                <div key={index} className="relative group">
                                                    <div className="aspect-square bg-muted rounded-lg overflow-hidden">
                                                        <img
                                                            src={URL.createObjectURL(file)}
                                                            alt={`Upload ${index + 1}`}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    </div>
                                                    <Button
                                                        type="button"
                                                        variant="destructive"
                                                        size="sm"
                                                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                                                        onClick={() => removeImage(index)}
                                                        disabled={isLoading}
                                                    >
                                                        <X className="h-3 w-3" />
                                                    </Button>
                                                    <p className="text-xs text-muted-foreground mt-1 truncate">
                                                        {file.name}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* AI Assistant */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Sparkles className="h-5 w-5 text-yellow-500" />
                                    AI Project Assistant
                                </CardTitle>
                                <CardDescription>
                                    Use our AI to help generate project ideas and descriptions
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Alert>
                                    <AlertCircle className="h-4 w-4" />
                                    <AlertDescription>
                                        AI assistant is coming soon! This feature will help you generate detailed project descriptions based on your ideas.
                                    </AlertDescription>
                                </Alert>
                            </CardContent>
                        </Card>

                        {/* Submit */}
                        <div className="flex justify-end gap-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => router.back()}
                                disabled={isLoading}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={isLoading}
                                size="lg"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Creating Project...
                                    </>
                                ) : (
                                    "Post Project"
                                )}
                            </Button>
                        </div>
                    </form>
                </Form>
            </div>
        </div>
    );
}