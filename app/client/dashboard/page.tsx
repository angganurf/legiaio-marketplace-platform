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
    Plus,
    Filter
} from "lucide-react";

export default function ClientDashboard() {
    const { user } = useAuth();

    // Mock data - replace with real API calls
    const stats = {
        totalProjects: 12,
        activeProjects: 3,
        completedProjects: 8,
        totalSpent: 85000000,
        averageRating: 4.8,
    };

    const recentProjects = [
        {
            id: "1",
            title: "Modern Office Interior Design",
            category: "Interior Design",
            status: "in_progress",
            budget: 50000000,
            bids: 8,
            deadline: "2024-12-15",
        },
        {
            id: "2", 
            title: "Residential House Renovation",
            category: "Renovation",
            status: "open",
            budget: 120000000,
            bids: 15,
            deadline: "2025-01-30",
        },
        {
            id: "3",
            title: "Restaurant Layout Design",
            category: "Architecture",
            status: "completed",
            budget: 75000000,
            rating: 5,
            completedDate: "2024-10-20",
        },
    ];

    const categories = [
        { name: "Architecture Design", count: 234, icon: Building2 },
        { name: "Interior Design", count: 189, icon: FileText },
        { name: "Construction", count: 156, icon: Building2 },
        { name: "Renovation", count: 98, icon: TrendingUp },
    ];

    const getStatusColor = (status: string) => {
        switch (status) {
            case "in_progress": return "bg-blue-500";
            case "open": return "bg-green-500";
            case "completed": return "bg-gray-500";
            case "cancelled": return "bg-red-500";
            default: return "bg-gray-500";
        }
    };

    const getStatusText = (status: string) => {
        switch (status) {
            case "in_progress": return "In Progress";
            case "open": return "Open for Bids";
            case "completed": return "Completed";
            case "cancelled": return "Cancelled";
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
                            <h1 className="text-3xl font-bold">Client Dashboard</h1>
                            <p className="text-muted-foreground mt-1">
                                Welcome back, {user?.name || "Client"}! Manage your projects and find professionals.
                            </p>
                        </div>
                        <Button asChild>
                            <a href="/projects/new">
                                <Plus className="mr-2 h-4 w-4" />
                                Post New Project
                            </a>
                        </Button>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8">
                {/* Stats Overview */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Projects</CardTitle>
                            <FileText className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.totalProjects}</div>
                            <p className="text-xs text-muted-foreground">
                                {stats.activeProjects} active
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
                            <TrendingUp className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                Rp {(stats.totalSpent / 1000000).toFixed(0)}M
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Across all projects
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Completed</CardTitle>
                            <Star className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.completedProjects}</div>
                            <p className="text-xs text-muted-foreground">
                                {stats.averageRating} avg rating
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Active Bids</CardTitle>
                            <MessageSquare className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">23</div>
                            <p className="text-xs text-muted-foreground">
                                On open projects
                            </p>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Recent Projects */}
                    <div className="lg:col-span-2">
                        <Tabs defaultValue="projects" className="space-y-4">
                            <div className="flex items-center justify-between">
                                <TabsList>
                                    <TabsTrigger value="projects">Recent Projects</TabsTrigger>
                                    <TabsTrigger value="bids">Active Bids</TabsTrigger>
                                    <TabsTrigger value="messages">Messages</TabsTrigger>
                                </TabsList>
                                <Button variant="outline" size="sm">
                                    <Filter className="mr-2 h-4 w-4" />
                                    Filter
                                </Button>
                            </div>

                            <TabsContent value="projects" className="space-y-4">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Your Projects</CardTitle>
                                        <CardDescription>
                                            Track your project progress and manage bids
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-4">
                                            {recentProjects.map((project) => (
                                                <div key={project.id} className="flex items-center justify-between p-4 border rounded-lg">
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <h3 className="font-semibold">{project.title}</h3>
                                                            <Badge variant="outline">{project.category}</Badge>
                                                            <Badge className={getStatusColor(project.status)}>
                                                                {getStatusText(project.status)}
                                                            </Badge>
                                                        </div>
                                                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                                            <span>Budget: Rp {(project.budget / 1000000).toFixed(0)}M</span>
                                                            <span>Bids: {project.bids}</span>
                                                            {project.deadline && (
                                                                <span className="flex items-center gap-1">
                                                                    <Clock className="h-3 w-3" />
                                                                    Deadline: {new Date(project.deadline).toLocaleDateString()}
                                                                </span>
                                                            )}
                                                        </div>
                                                        {project.status === "in_progress" && (
                                                            <div className="mt-2">
                                                                <Progress value={65} className="h-2" />
                                                                <p className="text-xs text-muted-foreground mt-1">65% Complete</p>
                                                            </div>
                                                        )}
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

                            <TabsContent value="bids" className="space-y-4">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Active Bids</CardTitle>
                                        <CardDescription>
                                            Review and manage bids on your projects
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-muted-foreground">No active bids at the moment.</p>
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            <TabsContent value="messages" className="space-y-4">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Messages</CardTitle>
                                        <CardDescription>
                                            Chat with professionals about your projects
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
                        {/* Popular Categories */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Popular Categories</CardTitle>
                                <CardDescription>
                                    Find professionals by expertise
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    {categories.map((category) => {
                                        const Icon = category.icon;
                                        return (
                                            <div key={category.name} className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <Icon className="h-4 w-4 text-muted-foreground" />
                                                    <span className="text-sm">{category.name}</span>
                                                </div>
                                                <Badge variant="secondary">{category.count}</Badge>
                                            </div>
                                        );
                                    })}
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
                                    <Search className="mr-2 h-4 w-4" />
                                    Find Professionals
                                </Button>
                                <Button variant="outline" className="w-full justify-start">
                                    <MessageSquare className="mr-2 h-4 w-4" />
                                    View Messages
                                </Button>
                                <Button variant="outline" className="w-full justify-start">
                                    <FileText className="mr-2 h-4 w-4" />
                                    Project Templates
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}