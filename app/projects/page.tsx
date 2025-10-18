"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { 
    Search, 
    Filter, 
    MapPin, 
    DollarSign, 
    Calendar, 
    Star, 
    Heart,
    Eye,
    Building,
    Home,
    ChevronDown,
    SlidersHorizontal
} from "lucide-react";

interface Project {
    id: string;
    title: string;
    description: string;
    budget: number;
    location: string;
    status: string;
    featured: boolean;
    deadline?: string;
    createdAt: string;
    client: {
        name: string;
        image?: string;
    };
    _count?: {
        bids: number;
    };
}

const categories = [
    { id: "1", name: "Architecture Design", icon: Building },
    { id: "2", name: "Interior Design", icon: Home },
    { id: "3", name: "Construction", icon: Building },
    { id: "4", name: "Renovation", icon: Building },
    { id: "5", name: "Project Management", icon: Building },
    { id: "6", name: "3D Visualization", icon: Building },
    { id: "7", name: "Structural Engineering", icon: Building },
    { id: "8", name: "Landscape Design", icon: Building },
    { id: "9", name: "Urban Planning", icon: Building },
    { id: "10", name: "Furniture Design", icon: Building },
];

const locations = [
    "Jakarta Selatan",
    "Jakarta Pusat", 
    "Jakarta Barat",
    "Jakarta Utara",
    "Jakarta Timur",
    "Bandung",
    "Surabaya",
    "Bali",
    "Yogyakarta",
    "Medan",
];

const budgetRanges = [
    { label: "Under 50M", min: 0, max: 50000000 },
    { label: "50M - 100M", min: 50000000, max: 100000000 },
    { label: "100M - 200M", min: 100000000, max: 200000000 },
    { label: "200M - 500M", min: 200000000, max: 500000000 },
    { label: "500M+", min: 500000000, max: Infinity },
];

export default function ProjectsPage() {
    const searchParams = useSearchParams();
    const [projects, setProjects] = useState<Project[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showFilters, setShowFilters] = useState(false);
    const [savedProjects, setSavedProjects] = useState<string[]>([]);

    // Filter states
    const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
    const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
    const [selectedLocation, setSelectedLocation] = useState(searchParams.get('location') || '');
    const [selectedBudget, setSelectedBudget] = useState(searchParams.get('budget') || '');
    const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'newest');
    const [featuredOnly, setFeaturedOnly] = useState(searchParams.get('featured') === 'true');

    // Mock projects data - replace with real API call
    const mockProjects: Project[] = [
        {
            id: "1",
            title: "Modern Office Interior Design",
            description: "Looking for a professional interior designer to create a modern and functional office space for our tech startup. The space should accommodate 50 employees with open workspace design, meeting rooms, and collaborative areas.",
            budget: 150000000,
            location: "Jakarta Selatan",
            status: "open",
            featured: true,
            deadline: "2024-12-15",
            createdAt: "2024-11-10T10:00:00Z",
            client: {
                name: "PT Teknologi Maju",
                image: "/api/placeholder/40/40"
            },
            _count: { bids: 12 }
        },
        {
            id: "2",
            title: "Villa Renovation in Bali",
            description: "Complete renovation of a 3-bedroom villa in Seminyak, Bali. Need architect and interior designer for modern tropical style renovation.",
            budget: 350000000,
            location: "Bali",
            status: "open",
            featured: false,
            deadline: "2025-02-28",
            createdAt: "2024-11-08T14:30:00Z",
            client: {
                name: "Private Client",
            },
            _count: { bids: 8 }
        },
        {
            id: "3",
            title: "Restaurant Design & Construction",
            description: "Design and build a new restaurant space for 80 seats. Need modern industrial design with full kitchen layout and dining area planning.",
            budget: 200000000,
            location: "Jakarta Pusat",
            status: "open",
            featured: true,
            deadline: "2025-01-31",
            createdAt: "2024-11-05T09:15:00Z",
            client: {
                name: "Citra Rasa Group",
            },
            _count: { bids: 15 }
        },
        {
            id: "4",
            title: "Residential House Architecture",
            description: "Design a modern minimalist house on 500m² land. 2 floors, 4 bedrooms, swimming pool, and garden area needed.",
            budget: 500000000,
            location: "Bandung",
            status: "open",
            featured: false,
            deadline: "2025-03-15",
            createdAt: "2024-11-03T16:45:00Z",
            client: {
                name: "Family Client",
            },
            _count: { bids: 20 }
        },
        {
            id: "5",
            title: "Retail Store Interior",
            description: "Interior design for fashion boutique in shopping mall. Need attractive display areas, fitting rooms, and storage design.",
            budget: 80000000,
            location: "Jakarta Utara",
            status: "open",
            featured: false,
            deadline: "2024-12-30",
            createdAt: "2024-11-01T11:20:00Z",
            client: {
                name: "Fashion Retail Corp",
            },
            _count: { bids: 6 }
        }
    ];

    useEffect(() => {
        // Simulate API call
        setTimeout(() => {
            let filteredProjects = [...mockProjects];

            // Apply filters
            if (searchQuery) {
                filteredProjects = filteredProjects.filter(project =>
                    project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    project.description.toLowerCase().includes(searchQuery.toLowerCase())
                );
            }

            if (selectedCategory) {
                // Filter by category
            }

            if (selectedLocation) {
                filteredProjects = filteredProjects.filter(project =>
                    project.location.toLowerCase().includes(selectedLocation.toLowerCase())
                );
            }

            if (selectedBudget) {
                const range = budgetRanges.find(r => r.label === selectedBudget);
                if (range) {
                    filteredProjects = filteredProjects.filter(project =>
                        project.budget >= range.min && project.budget <= range.max
                    );
                }
            }

            if (featuredOnly) {
                filteredProjects = filteredProjects.filter(project => project.featured);
            }

            // Apply sorting
            filteredProjects.sort((a, b) => {
                switch (sortBy) {
                    case 'newest':
                        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
                    case 'budget_high':
                        return b.budget - a.budget;
                    case 'budget_low':
                        return a.budget - b.budget;
                    case 'bids_most':
                        return (b._count?.bids || 0) - (a._count?.bids || 0);
                    default:
                        return 0;
                }
            });

            setProjects(filteredProjects);
            setIsLoading(false);
        }, 1000);
    }, [searchQuery, selectedCategory, selectedLocation, selectedBudget, sortBy, featuredOnly]);

    const toggleSaveProject = (projectId: string) => {
        setSavedProjects(prev =>
            prev.includes(projectId)
                ? prev.filter(id => id !== projectId)
                : [...prev, projectId]
        );
    };

    const formatBudget = (budget: number) => {
        if (budget >= 1000000000) {
            return `Rp ${(budget / 1000000000).toFixed(1)}B`;
        } else if (budget >= 1000000) {
            return `Rp ${(budget / 1000000).toFixed(0)}M`;
        } else {
            return `Rp ${(budget / 1000).toFixed(0)}K`;
        }
    };

    const getDaysLeft = (deadline: string) => {
        const days = Math.ceil((new Date(deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
        return days;
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-background">
                <div className="container mx-auto px-4 py-8">
                    <div className="animate-pulse">
                        <div className="h-8 bg-muted rounded w-1/3 mb-8"></div>
                        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                            <div className="lg:col-span-3 space-y-4">
                                {[...Array(5)].map((_, i) => (
                                    <div key={i} className="h-48 bg-muted rounded-lg"></div>
                                ))}
                            </div>
                            <div className="h-96 bg-muted rounded-lg"></div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <div className="container mx-auto px-4 py-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold mb-2">Browse Projects</h1>
                            <p className="text-muted-foreground">
                                Find architectural and design projects that match your expertise
                            </p>
                        </div>
                        <Button asChild>
                            <a href="/projects/new">
                                Post New Project
                            </a>
                        </Button>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8">
                {/* Search and Filters Bar */}
                <div className="mb-8 space-y-4">
                    <div className="flex flex-col lg:flex-row gap-4">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search projects by title or description..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                        <div className="flex gap-2">
                            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                                <SelectTrigger className="w-48">
                                    <SelectValue placeholder="Category" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="">All Categories</SelectItem>
                                    {categories.map((category) => (
                                        <SelectItem key={category.id} value={category.id}>
                                            {category.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                                <SelectTrigger className="w-48">
                                    <SelectValue placeholder="Location" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="">All Locations</SelectItem>
                                    {locations.map((location) => (
                                        <SelectItem key={location} value={location}>
                                            {location}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Button
                                variant="outline"
                                onClick={() => setShowFilters(!showFilters)}
                                className="lg:hidden"
                            >
                                <SlidersHorizontal className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>

                    {/* Advanced Filters */}
                    <div className={`flex flex-col lg:flex-row gap-4 items-center ${showFilters ? 'flex' : 'hidden lg:flex'}`}>
                        <Select value={selectedBudget} onValueChange={setSelectedBudget}>
                            <SelectTrigger className="w-48">
                                <SelectValue placeholder="Budget Range" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="">All Budgets</SelectItem>
                                {budgetRanges.map((range) => (
                                    <SelectItem key={range.label} value={range.label}>
                                        {range.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Select value={sortBy} onValueChange={setSortBy}>
                            <SelectTrigger className="w-48">
                                <SelectValue placeholder="Sort By" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="newest">Newest First</SelectItem>
                                <SelectItem value="budget_high">Budget: High to Low</SelectItem>
                                <SelectItem value="budget_low">Budget: Low to High</SelectItem>
                                <SelectItem value="bids_most">Most Bids</SelectItem>
                            </SelectContent>
                        </Select>
                        <div className="flex items-center space-x-2">
                            <Checkbox
                                id="featured"
                                checked={featuredOnly}
                                onCheckedChange={(checked) => setFeaturedOnly(checked as boolean)}
                            />
                            <Label htmlFor="featured" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                Featured only
                            </Label>
                        </div>
                    </div>
                </div>

                {/* Results */}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-3">
                        <div className="flex items-center justify-between mb-6">
                            <p className="text-sm text-muted-foreground">
                                Showing {projects.length} projects
                            </p>
                            <div className="flex items-center gap-2">
                                <Button variant="outline" size="sm">
                                    <Heart className="h-4 w-4 mr-2" />
                                    Saved ({savedProjects.length})
                                </Button>
                            </div>
                        </div>

                        <div className="space-y-6">
                            {projects.map((project) => (
                                <Card key={project.id} className="hover:shadow-lg transition-shadow">
                                    <CardHeader>
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <CardTitle className="text-xl">{project.title}</CardTitle>
                                                    {project.featured && (
                                                        <Badge className="bg-gradient-to-r from-blue-500 to-purple-600">
                                                            Featured
                                                        </Badge>
                                                    )}
                                                </div>
                                                <CardDescription className="text-base line-clamp-2">
                                                    {project.description}
                                                </CardDescription>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => toggleSaveProject(project.id)}
                                                className="ml-4"
                                            >
                                                <Heart
                                                    className={`h-5 w-5 ${
                                                        savedProjects.includes(project.id)
                                                            ? 'fill-red-500 text-red-500'
                                                            : 'text-muted-foreground'
                                                    }`}
                                                />
                                            </Button>
                                        </div>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                                            <div className="flex items-center gap-2 text-sm">
                                                <DollarSign className="h-4 w-4 text-muted-foreground" />
                                                <span className="font-medium">{formatBudget(project.budget)}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-sm">
                                                <MapPin className="h-4 w-4 text-muted-foreground" />
                                                <span>{project.location}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-sm">
                                                <Calendar className="h-4 w-4 text-muted-foreground" />
                                                <span>{project.deadline && `${getDaysLeft(project.deadline)} days left`}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-sm">
                                                <Eye className="h-4 w-4 text-muted-foreground" />
                                                <span>{project._count?.bids || 0} bids</span>
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
                                                    <span className="text-xs font-medium">
                                                        {project.client.name.charAt(0)}
                                                    </span>
                                                </div>
                                                <span className="text-sm text-muted-foreground">
                                                    {project.client.name}
                                                </span>
                                                <span className="text-xs text-muted-foreground">
                                                    • {new Date(project.createdAt).toLocaleDateString()}
                                                </span>
                                            </div>
                                            <div className="flex gap-2">
                                                <Button variant="outline" size="sm">
                                                    View Details
                                                </Button>
                                                <Button size="sm">
                                                    Place Bid
                                                </Button>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>

                        {projects.length === 0 && (
                            <Card>
                                <CardContent className="text-center py-12">
                                    <p className="text-muted-foreground mb-4">
                                        No projects found matching your criteria.
                                    </p>
                                    <Button variant="outline">
                                        Clear Filters
                                    </Button>
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Quick Stats */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Platform Stats</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex justify-between">
                                    <span className="text-sm">Active Projects</span>
                                    <span className="font-medium">156</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-sm">Total Professionals</span>
                                    <span className="font-medium">2,847</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-sm">Projects Completed</span>
                                    <span className="font-medium">1,234</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-sm">Total Value</span>
                                    <span className="font-medium">Rp 45.6B</span>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Top Categories */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Top Categories</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {categories.slice(0, 5).map((category) => {
                                    const Icon = category.icon;
                                    return (
                                        <div key={category.id} className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <Icon className="h-4 w-4 text-muted-foreground" />
                                                <span className="text-sm">{category.name}</span>
                                            </div>
                                            <Badge variant="secondary">23</Badge>
                                        </div>
                                    );
                                })}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}