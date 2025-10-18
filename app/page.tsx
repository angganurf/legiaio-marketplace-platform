"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AuthButtons, HeroAuthButtons } from "@/components/auth-buttons";
import { ThemeToggle } from "@/components/theme-toggle";
import {
    Search,
    MapPin,
    Star,
    Users,
    Building,
    Home,
    ArrowRight,
    CheckCircle,
    TrendingUp,
    Award,
    Clock,
    DollarSign,
    Sparkles
} from "lucide-react";
import Link from "next/link";

// Mock data for portfolio highlights
const featuredProfessionals = [
    {
        id: "1",
        name: "Architama Studio",
        title: "Architecture & Interior Design",
        location: "Jakarta Selatan",
        rating: 4.9,
        completedProjects: 127,
        isLegiaPro: true,
        specialties: ["Modern Architecture", "Interior Design", "3D Visualization"],
        image: "/api/placeholder/400/300",
        recentProject: "Modern Office Complex - CBD Jakarta"
    },
    {
        id: "2", 
        name: "Kreasi Ruang",
        title: "Interior Design Consultant",
        location: "Bandung",
        rating: 4.8,
        completedProjects: 89,
        isLegiaPro: true,
        specialties: ["Residential", "Commercial", "Hospitality"],
        image: "/api/placeholder/400/300",
        recentProject: "Luxury Villa Interior - Bali"
    },
    {
        id: "3",
        name: "Mandiri Konstruksi",
        title: "Construction & Renovation",
        location: "Surabaya",
        rating: 4.7,
        completedProjects: 156,
        isLegiaPro: false,
        specialties: ["Construction", "Renovation", "Project Management"],
        image: "/api/placeholder/400/300",
        recentProject: "Restaurant Chain Renovation - East Java"
    },
    {
        id: "4",
        name: "Desain Nusantara",
        title: "Traditional & Modern Architecture",
        location: "Yogyakarta",
        rating: 5.0,
        completedProjects: 43,
        isLegiaPro: true,
        specialties: ["Cultural Architecture", "Restoration", "Landscape"],
        image: "/api/placeholder/400/300",
        recentProject: "Cultural Center Restoration - Yogyakarta"
    }
];

const recentProjects = [
    {
        id: "1",
        title: "Modern Office Interior Design",
        budget: 150000000,
        location: "Jakarta Selatan",
        category: "Interior Design",
        bids: 12,
        deadline: "2024-12-15",
        featured: true
    },
    {
        id: "2",
        title: "Villa Renovation in Bali",
        budget: 350000000,
        location: "Bali",
        category: "Renovation",
        bids: 8,
        deadline: "2025-02-28",
        featured: false
    },
    {
        id: "3",
        title: "Restaurant Design & Construction",
        budget: 200000000,
        location: "Jakarta Pusat",
        category: "Architecture",
        bids: 15,
        deadline: "2025-01-31",
        featured: true
    }
];

const categories = [
    { name: "Architecture Design", count: 234, icon: Building, color: "bg-blue-500" },
    { name: "Interior Design", count: 189, icon: Home, color: "bg-purple-500" },
    { name: "Construction", count: 156, icon: Building, color: "bg-green-500" },
    { name: "Renovation", count: 98, icon: TrendingUp, color: "bg-orange-500" },
];

const stats = {
    totalProfessionals: 2847,
    completedProjects: 1234,
    totalValue: 45600000000,
    clientSatisfaction: 4.8
};

export default function Home() {
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("");
    const [selectedLocation, setSelectedLocation] = useState("");

    const formatCurrency = (amount: number) => {
        if (amount >= 1000000000) {
            return `Rp ${(amount / 1000000000).toFixed(1)}B`;
        } else if (amount >= 1000000) {
            return `Rp ${(amount / 1000000).toFixed(0)}M`;
        } else {
            return `Rp ${(amount / 1000).toFixed(0)}K`;
        }
    };

    const getDaysLeft = (deadline: string) => {
        const days = Math.ceil((new Date(deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
        return days;
    };

    return (
        <div className="min-h-screen">
            {/* Navigation */}
            <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
                <div className="container mx-auto px-4 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Building className="h-8 w-8 text-primary" />
                            <span className="text-xl font-bold">Legia.io</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <nav className="hidden md:flex items-center gap-6">
                                <Link href="/projects" className="text-sm font-medium hover:text-primary">
                                    Find Projects
                                </Link>
                                <Link href="/professionals" className="text-sm font-medium hover:text-primary">
                                    Find Professionals
                                </Link>
                                <Link href="/how-it-works" className="text-sm font-medium hover:text-primary">
                                    How it Works
                                </Link>
                            </nav>
                            <div className="flex items-center gap-2">
                                <AuthButtons />
                                <ThemeToggle />
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            {/* Hero Section */}
            <section className="bg-gradient-to-br from-primary/5 via-background to-primary/5 py-20 lg:py-32">
                <div className="container mx-auto px-4">
                    <div className="text-center max-w-4xl mx-auto">
                        <Badge className="mb-4 bg-gradient-to-r from-blue-500 to-purple-600">
                            <Sparkles className="mr-1 h-3 w-3" />
                            Indonesia's Premier Architecture Marketplace
                        </Badge>
                        <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                            Connect with Expert Architects, Designers & Contractors
                        </h1>
                        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
                            Transform your vision into reality with Indonesia's top professionals. 
                            From concept to completion, we bring your architectural dreams to life.
                        </p>
                        
                        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
                            <HeroAuthButtons />
                        </div>

                        {/* Quick Search */}
                        <div className="bg-background rounded-xl shadow-lg p-6 max-w-3xl mx-auto">
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <div className="md:col-span-2 relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        placeholder="What are you looking for?"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="pl-10"
                                    />
                                </div>
                                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {categories.map((category) => (
                                            <SelectItem key={category.name} value={category.name}>
                                                {category.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Location" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Jakarta">Jakarta</SelectItem>
                                        <SelectItem value="Bandung">Bandung</SelectItem>
                                        <SelectItem value="Surabaya">Surabaya</SelectItem>
                                        <SelectItem value="Bali">Bali</SelectItem>
                                        <SelectItem value="Yogyakarta">Yogyakarta</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <Button className="w-full mt-4" size="lg">
                                Search Professionals & Projects
                                <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="py-16 bg-muted/50">
                <div className="container mx-auto px-4">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                        <div className="text-center">
                            <div className="text-3xl font-bold text-primary mb-2">
                                {stats.totalProfessionals.toLocaleString()}
                            </div>
                            <div className="text-sm text-muted-foreground">Verified Professionals</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-primary mb-2">
                                {stats.completedProjects.toLocaleString()}
                            </div>
                            <div className="text-sm text-muted-foreground">Projects Completed</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-primary mb-2">
                                {formatCurrency(stats.totalValue)}
                            </div>
                            <div className="text-sm text-muted-foreground">Total Project Value</div>
                        </div>
                        <div className="text-center">
                            <div className="flex items-center justify-center gap-1">
                                <div className="text-3xl font-bold text-primary">{stats.clientSatisfaction}</div>
                                <Star className="h-6 w-6 fill-yellow-400 text-yellow-400" />
                            </div>
                            <div className="text-sm text-muted-foreground">Client Satisfaction</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Featured Professionals */}
            <section className="py-20">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold mb-4">Featured Professionals</h2>
                        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                            Discover top-rated architects, designers, and contractors verified by Legia.io
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        {featuredProfessionals.map((professional) => (
                            <Card key={professional.id} className="group hover:shadow-lg transition-all duration-300">
                                <div className="aspect-video bg-muted rounded-t-lg overflow-hidden">
                                    <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                                        <Building className="h-12 w-12 text-primary/50" />
                                    </div>
                                </div>
                                <CardHeader>
                                    <div className="flex items-center justify-between mb-2">
                                        <Badge className="bg-gradient-to-r from-blue-500 to-purple-600">
                                            {professional.isLegiaPro && (
                                                <>
                                                    <Award className="mr-1 h-3 w-3" />
                                                    LegiaPro
                                                </>
                                            )}
                                        </Badge>
                                        <div className="flex items-center gap-1">
                                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                                            <span className="text-sm font-medium">{professional.rating}</span>
                                        </div>
                                    </div>
                                    <CardTitle className="text-lg">{professional.name}</CardTitle>
                                    <CardDescription>{professional.title}</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <MapPin className="h-3 w-3" />
                                            <span>{professional.location}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <CheckCircle className="h-3 w-3" />
                                            <span>{professional.completedProjects} projects completed</span>
                                        </div>
                                        <div className="flex flex-wrap gap-1">
                                            {professional.specialties.slice(0, 2).map((specialty) => (
                                                <Badge key={specialty} variant="secondary" className="text-xs">
                                                    {specialty}
                                                </Badge>
                                            ))}
                                            {professional.specialties.length > 2 && (
                                                <Badge variant="outline" className="text-xs">
                                                    +{professional.specialties.length - 2} more
                                                </Badge>
                                            )}
                                        </div>
                                        <Button className="w-full mt-4" size="sm">
                                            View Profile
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                    <div className="text-center">
                        <Button variant="outline" size="lg">
                            View All Professionals
                            <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </section>

            {/* Recent Projects */}
            <section className="py-20 bg-muted/50">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold mb-4">Recent Projects</h2>
                        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                            Browse the latest architectural and design projects seeking talented professionals
                        </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                        {recentProjects.map((project) => (
                            <Card key={project.id} className="group hover:shadow-lg transition-all duration-300">
                                <CardHeader>
                                    <div className="flex items-center justify-between mb-2">
                                        <Badge variant="outline">{project.category}</Badge>
                                        {project.featured && (
                                            <Badge className="bg-gradient-to-r from-blue-500 to-purple-600">
                                                Featured
                                            </Badge>
                                        )}
                                    </div>
                                    <CardTitle className="text-lg line-clamp-2">{project.title}</CardTitle>
                                    <CardDescription>
                                        <div className="flex items-center gap-4 text-sm">
                                            <span className="flex items-center gap-1">
                                                <DollarSign className="h-3 w-3" />
                                                {formatCurrency(project.budget)}
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <MapPin className="h-3 w-3" />
                                                {project.location}
                                            </span>
                                        </div>
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="flex items-center gap-1">
                                                <Users className="h-3 w-3" />
                                                {project.bids} bids
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Clock className="h-3 w-3" />
                                                {getDaysLeft(project.deadline)} days left
                                            </span>
                                        </div>
                                        <Button className="w-full" size="sm">
                                            View Details
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                    <div className="text-center">
                        <Button asChild size="lg">
                            <Link href="/projects">
                                Browse All Projects
                                <ArrowRight className="ml-2 h-4 w-4" />
                            </Link>
                        </Button>
                    </div>
                </div>
            </section>

            {/* Categories */}
            <section className="py-20">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold mb-4">Popular Categories</h2>
                        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                            Find professionals specialized in your specific needs
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {categories.map((category) => {
                            const Icon = category.icon;
                            return (
                                <Card key={category.name} className="group hover:shadow-lg transition-all duration-300 cursor-pointer">
                                    <CardContent className="p-6 text-center">
                                        <div className={`w-16 h-16 rounded-full ${category.color} bg-opacity-10 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform`}>
                                            <Icon className={`h-8 w-8 ${category.color.replace('bg-', 'text-')}`} />
                                        </div>
                                        <h3 className="font-semibold text-lg mb-2">{category.name}</h3>
                                        <p className="text-muted-foreground mb-4">
                                            {category.count} professionals available
                                        </p>
                                        <Button variant="outline" size="sm" className="w-full">
                                            Explore
                                        </Button>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 bg-gradient-to-r from-primary/5 to-primary/10">
                <div className="container mx-auto px-4 text-center">
                    <Badge className="mb-4">Get Started Today</Badge>
                    <h2 className="text-3xl font-bold mb-4">Ready to Start Your Project?</h2>
                    <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
                        Join thousands of satisfied clients who have transformed their spaces with Legia.io professionals.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Button size="lg" asChild>
                            <Link href="/sign-up">
                                Post Your Project
                                <ArrowRight className="ml-2 h-4 w-4" />
                            </Link>
                        </Button>
                        <Button variant="outline" size="lg" asChild>
                            <Link href="/professionals">
                                Browse Professionals
                            </Link>
                        </Button>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-muted/50 py-12">
                <div className="container mx-auto px-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                        <div>
                            <div className="flex items-center gap-2 mb-4">
                                <Building className="h-6 w-6 text-primary" />
                                <span className="font-bold">Legia.io</span>
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Indonesia's premier marketplace for architecture, design, and construction services.
                            </p>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-4">For Clients</h4>
                            <ul className="space-y-2 text-sm text-muted-foreground">
                                <li><Link href="/how-it-works" className="hover:text-primary">How it Works</Link></li>
                                <li><Link href="/projects" className="hover:text-primary">Browse Projects</Link></li>
                                <li><Link href="/professionals" className="hover:text-primary">Find Professionals</Link></li>
                                <li><Link href="/pricing" className="hover:text-primary">Pricing</Link></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-4">For Professionals</h4>
                            <ul className="space-y-2 text-sm text-muted-foreground">
                                <li><Link href="/professional/join" className="hover:text-primary">Join as Professional</Link></li>
                                <li><Link href="/professional/benefits" className="hover:text-primary">Benefits</Link></li>
                                <li><Link href="/professional/success" className="hover:text-primary">Success Stories</Link></li>
                                <li><Link href="/professional/resources" className="hover:text-primary">Resources</Link></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-4">Company</h4>
                            <ul className="space-y-2 text-sm text-muted-foreground">
                                <li><Link href="/about" className="hover:text-primary">About Us</Link></li>
                                <li><Link href="/contact" className="hover:text-primary">Contact</Link></li>
                                <li><Link href="/careers" className="hover:text-primary">Careers</Link></li>
                                <li><Link href="/blog" className="hover:text-primary">Blog</Link></li>
                            </ul>
                        </div>
                    </div>
                    <div className="border-t mt-8 pt-8 text-center text-sm text-muted-foreground">
                        <p>&copy; 2024 Legia.io. All rights reserved.</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}