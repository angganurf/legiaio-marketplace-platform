"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { 
    Building2, 
    Search, 
    MessageSquare, 
    Star, 
    Clock, 
    TrendingUp,
    FileText,
    DollarSign,
    Users,
    Award,
    Calendar
} from "lucide-react";

export default function ProfessionalDashboard() {
    const { user } = useAuth();

    // Mock data - replace with real API calls
    const stats = {
        totalProjects: 28,
        activeProjects: 4,
        completedProjects: 22,
        totalEarnings: 450000000,
        averageRating: 4.9,
        successRate: 95,
        responseTime: "2 hours",
    };

    const activeBids = [
        {
            id: "1",
            projectTitle: "Modern Office Interior Design",
            clientName: "PT Teknologi Maju",
            budget: 50000000,
            bidAmount: 45000000,
            status: "pending",
            submittedDate: "2024-11-15",
            deadline: "2024-12-15",
        },
        {
            id: "2",
            projectTitle: "Residential House Renovation",
            clientName: "Budi Santoso",
            budget: 120000000,
            bidAmount: 110000000,
            status: "accepted",
            submittedDate: "2024-11-10",
            deadline: "2025-01-30",
        },
        {
            id: "3",
            projectTitle: "Restaurant Layout Design",
            clientName: "Citra Rasa Group",
            budget: 75000000,
            bidAmount: 70000000,
            status: "rejected",
            submittedDate: "2024-11-08",
            deadline: "2024-12-20",
        },
    ];

    const recentProjects = [
        {
            id: "1",
            title: "Co-working Space Design",
            client: "StartUp Hub Indonesia",
            status: "in_progress",
            progress: 75,
            deadline: "2024-12-01",
            earnings: 85000000,
        },
        {
            id: "2",
            title: "Villa Interior in Bali",
            client: "Private Client",
            status: "completed",
            progress: 100,
            completedDate: "2024-10-15",
            earnings: 120000000,
            rating: 5,
        },
        {
            id: "3",
            title: "Retail Store Renovation",
            client: "Fashion Retail Corp",
            status: "in_progress",
            progress: 30,
            deadline: "2025-01-15",
            earnings: 95000000,
        },
    ];

    const recommendedProjects = [
        {
            id: "1",
            title: "Apartment Renovation",
            budget: "Rp 80M - 120M",
            location: "Jakarta Selatan",
            category: "Renovation",
            deadline: "2024-12-30",
            matchScore: 95,
        },
        {
            id: "2",
            title: "Office Interior Design",
            budget: "Rp 100M - 150M",
            location: "Jakarta Pusat",
            category: "Interior Design",
            deadline: "2025-01-15",
            matchScore: 88,
        },
        {
            id: "3",
            title: "Restaurant Design",
            budget: "Rp 60M - 90M",
            location: "Bandung",
            category: "Architecture",
            deadline: "2024-12-20",
            matchScore: 82,
        },
    ];

    const getStatusColor = (status: string) => {
        switch (status) {
            case "pending": return "bg-yellow-500";
            case "accepted": return "bg-green-500";
            case "rejected": return "bg-red-500";
            case "in_progress": return "bg-blue-500";
            case "completed": return "bg-gray-500";
            default: return "bg-gray-500";
        }
    };

    const getStatusText = (status: string) => {
        switch (status) {
            case "pending": return "Pending";
            case "accepted": return "Accepted";
            case "rejected": return "Rejected";
            case "in_progress": return "In Progress";
            case "completed": return "Completed";
            default: return status;
        }
    };

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <div className="container mx-auto px-4 py-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <h1 className="text-3xl font-bold">Professional Dashboard</h1>
                                {user?.kycStatus === "verified" && (
                                    <Badge className="bg-gradient-to-r from-blue-500 to-purple-600">
                                        <Award className="mr-1 h-3 w-3" />
                                        LegiaPro Verified
                                    </Badge>
                                )}
                            </div>
                            <p className="text-muted-foreground">
                                Welcome back, {user?.name || "Professional"}! Manage your projects and find new opportunities.
                            </p>
                        </div>
                        <div className="flex gap-2">
                            <Button variant="outline">
                                <Calendar className="mr-2 h-4 w-4" />
                                Schedule
                            </Button>
                            <Button>
                                <Search className="mr-2 h-4 w-4" />
                                Find Projects
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8">
                {/* Stats Overview */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                Rp {(stats.totalEarnings / 1000000).toFixed(0)}M
                            </div>
                            <p className="text-xs text-muted-foreground">
                                +12% from last month
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Active Projects</CardTitle>
                            <FileText className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.activeProjects}</div>
                            <p className="text-xs text-muted-foreground">
                                {stats.completedProjects} completed
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
                            <TrendingUp className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.successRate}%</div>
                            <p className="text-xs text-muted-foreground">
                                Above average
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Rating</CardTitle>
                            <Star className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center gap-1">
                                <div className="text-2xl font-bold">{stats.averageRating}</div>
                                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            </div>
                            <p className="text-xs text-muted-foreground">
                                {stats.responseTime} avg response
                            </p>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2">
                        <Tabs defaultValue="bids" className="space-y-4">
                            <TabsList>
                                <TabsTrigger value="bids">Active Bids</TabsTrigger>
                                <TabsTrigger value="projects">My Projects</TabsTrigger>
                                <TabsTrigger value="recommended">Recommended</TabsTrigger>
                                <TabsTrigger value="messages">Messages</TabsTrigger>
                            </TabsList>

                            <TabsContent value="bids" className="space-y-4">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Your Active Bids</CardTitle>
                                        <CardDescription>
                                            Track the status of your project bids
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-4">
                                            {activeBids.map((bid) => (
                                                <div key={bid.id} className="flex items-center justify-between p-4 border rounded-lg">
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <h3 className="font-semibold">{bid.projectTitle}</h3>
                                                            <Badge className={getStatusColor(bid.status)}>
                                                                {getStatusText(bid.status)}
                                                            </Badge>
                                                        </div>
                                                        <p className="text-sm text-muted-foreground mb-2">
                                                            Client: {bid.clientName}
                                                        </p>
                                                        <div className="flex items-center gap-4 text-sm">
                                                            <span>Budget: Rp {(bid.budget / 1000000).toFixed(0)}M</span>
                                                            <span>Your Bid: Rp {(bid.bidAmount / 1000000).toFixed(0)}M</span>
                                                            <span className="flex items-center gap-1">
                                                                <Clock className="h-3 w-3" />
                                                                {new Date(bid.deadline).toLocaleDateString()}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <Button variant="outline" size="sm">
                                                        View Details
                                                    </Button>
                                                </div>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            <TabsContent value="projects" className="space-y-4">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Active Projects</CardTitle>
                                        <CardDescription>
                                            Manage your ongoing and completed projects
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-4">
                                            {recentProjects.map((project) => (
                                                <div key={project.id} className="flex items-center justify-between p-4 border rounded-lg">
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <h3 className="font-semibold">{project.title}</h3>
                                                            <Badge className={getStatusColor(project.status)}>
                                                                {getStatusText(project.status)}
                                                            </Badge>
                                                            {project.rating && (
                                                                <div className="flex items-center gap-1">
                                                                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                                                    <span className="text-sm">{project.rating}</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                        <p className="text-sm text-muted-foreground mb-2">
                                                            Client: {project.client}
                                                        </p>
                                                        <div className="flex items-center gap-4 text-sm">
                                                            <span>Earnings: Rp {(project.earnings / 1000000).toFixed(0)}M</span>
                                                            {project.deadline && (
                                                                <span className="flex items-center gap-1">
                                                                    <Clock className="h-3 w-3" />
                                                                    {new Date(project.deadline).toLocaleDateString()}
                                                                </span>
                                                            )}
                                                        </div>
                                                        {project.status === "in_progress" && (
                                                            <div className="mt-2">
                                                                <Progress value={project.progress} className="h-2" />
                                                                <p className="text-xs text-muted-foreground mt-1">
                                                                    {project.progress}% Complete
                                                                </p>
                                                            </div>
                                                        )}
                                                    </div>
                                                    <Button variant="outline" size="sm">
                                                        Manage
                                                    </Button>
                                                </div>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            <TabsContent value="recommended" className="space-y-4">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Recommended Projects</CardTitle>
                                        <CardDescription>
                                            Projects that match your expertise
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-4">
                                            {recommendedProjects.map((project) => (
                                                <div key={project.id} className="flex items-center justify-between p-4 border rounded-lg">
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <h3 className="font-semibold">{project.title}</h3>
                                                            <Badge variant="outline">{project.category}</Badge>
                                                            <Badge className="bg-green-500">
                                                                {project.matchScore}% Match
                                                            </Badge>
                                                        </div>
                                                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                                            <span>{project.budget}</span>
                                                            <span>{project.location}</span>
                                                            <span className="flex items-center gap-1">
                                                                <Clock className="h-3 w-3" />
                                                                {new Date(project.deadline).toLocaleDateString()}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <Button size="sm">
                                                        Place Bid
                                                    </Button>
                                                </div>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            <TabsContent value="messages" className="space-y-4">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Messages</CardTitle>
                                        <CardDescription>
                                            Chat with clients about projects
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-muted-foreground">No new messages.</p>
                                    </CardContent>
                                </Card>
                            </TabsContent>
                        </Tabs>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Profile Completion */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Profile Completion</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span>Overall</span>
                                        <span>85%</span>
                                    </div>
                                    <Progress value={85} className="h-2" />
                                </div>
                                <div className="mt-4 space-y-2">
                                    <div className="flex items-center gap-2 text-sm">
                                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                        <span>Basic Information</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm">
                                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                        <span>Portfolio</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm">
                                        <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                                        <span>Verification</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm">
                                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                        <span>Services</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Quick Actions */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Quick Actions</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                <Button variant="outline" className="w-full justify-start">
                                    <Users className="mr-2 h-4 w-4" />
                                    Edit Profile
                                </Button>
                                <Button variant="outline" className="w-full justify-start">
                                    <FileText className="mr-2 h-4 w-4" />
                                    Update Portfolio
                                </Button>
                                <Button variant="outline" className="w-full justify-start">
                                    <Search className="mr-2 h-4 w-4" />
                                    Browse Projects
                                </Button>
                                <Button variant="outline" className="w-full justify-start">
                                    <MessageSquare className="mr-2 h-4 w-4" />
                                    Messages
                                </Button>
                            </CardContent>
                        </Card>

                        {/* Performance Tips */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Performance Tips</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="text-sm">
                                    <p className="font-medium text-green-600 mb-1">✓ Great Response Time</p>
                                    <p className="text-muted-foreground">You're responding faster than 90% of professionals</p>
                                </div>
                                <div className="text-sm">
                                    <p className="font-medium text-blue-600 mb-1">💡 Update Your Portfolio</p>
                                    <p className="text-muted-foreground">Add recent projects to attract more clients</p>
                                </div>
                                <div className="text-sm">
                                    <p className="font-medium text-yellow-600 mb-1">⭐ Get More Reviews</p>
                                    <p className="text-muted-foreground">Request reviews from completed projects</p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}