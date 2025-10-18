"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/lib/auth-client";
import { 
    DollarSign, 
    Clock, 
    Calendar, 
    FileText, 
    Send, 
    AlertCircle,
    Plus,
    X,
    CheckCircle
} from "lucide-react";

const bidSchema = z.object({
    amount: z.number().min(1000000, "Minimum bid amount is Rp 1,000,000"),
    timeline: z.number().min(1, "Timeline must be at least 1 day"),
    message: z.string().min(20, "Message must be at least 20 characters"),
    terms: z.array(z.string()).optional(),
});

type BidForm = z.infer<typeof bidSchema>;

interface BidFormProps {
    projectId: string;
    projectTitle: string;
    projectBudget: number;
    projectDeadline?: string;
    onBidPlaced?: () => void;
    onCancel?: () => void;
}

const commonTerms = [
    "50% upfront payment",
    "25% milestone payment",
    "25% final payment upon completion",
    "Unlimited revisions within scope",
    "Weekly progress reports",
    "Material sourcing included",
    "Permit application assistance",
    "3D renderings included",
    "Post-completion support",
    "Warranty for workmanship",
];

export default function BidForm({ 
    projectId, 
    projectTitle, 
    projectBudget, 
    projectDeadline,
    onBidPlaced,
    onCancel 
}: BidFormProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [selectedTerms, setSelectedTerms] = useState<string[]>([]);
    const [customTerm, setCustomTerm] = useState("");
    const { user } = useAuth();

    const form = useForm<BidForm>({
        resolver: zodResolver(bidSchema),
        defaultValues: {
            amount: Math.round(projectBudget * 0.9), // Default to 90% of project budget
            timeline: 30,
            message: "",
            terms: [],
        },
    });

    const toggleTerm = (term: string) => {
        setSelectedTerms(prev => 
            prev.includes(term) 
                ? prev.filter(t => t !== term)
                : [...prev, term]
        );
    };

    const addCustomTerm = () => {
        if (customTerm.trim() && !selectedTerms.includes(customTerm.trim())) {
            setSelectedTerms(prev => [...prev, customTerm.trim()]);
            setCustomTerm("");
        }
    };

    const removeTerm = (term: string) => {
        setSelectedTerms(prev => prev.filter(t => t !== term));
    };

    const onSubmit = async (data: BidForm) => {
        if (!user) {
            return;
        }

        setIsLoading(true);

        try {
            const response = await fetch('/api/bids', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    projectId,
                    ...data,
                    terms: selectedTerms,
                }),
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || 'Failed to place bid');
            }

            const result = await response.json();

            if (onBidPlaced) {
                onBidPlaced();
            }

            // Show success message or redirect
            console.log('Bid placed successfully:', result);

        } catch (error) {
            console.error('Bid placement error:', error);
            // Handle error appropriately
        } finally {
            setIsLoading(false);
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    const getDaysUntilDeadline = (deadline: string) => {
        const days = Math.ceil((new Date(deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
        return days;
    };

    return (
        <div className="max-w-4xl mx-auto">
            <Card>
                <CardHeader>
                    <div className="flex items-start justify-between">
                        <div>
                            <CardTitle>Place Your Bid</CardTitle>
                            <CardDescription className="mt-2">
                                Submit your proposal for: <span className="font-medium">{projectTitle}</span>
                            </CardDescription>
                        </div>
                        {onCancel && (
                            <Button variant="ghost" size="sm" onClick={onCancel}>
                                <X className="h-4 w-4" />
                            </Button>
                        )}
                    </div>
                </CardHeader>
                <CardContent>
                    {/* Project Summary */}
                    <div className="bg-muted/50 rounded-lg p-4 mb-6">
                        <h3 className="font-medium mb-3">Project Details</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                            <div className="flex items-center gap-2">
                                <DollarSign className="h-4 w-4 text-muted-foreground" />
                                <span>Client Budget: {formatCurrency(projectBudget)}</span>
                            </div>
                            {projectDeadline && (
                                <div className="flex items-center gap-2">
                                    <Calendar className="h-4 w-4 text-muted-foreground" />
                                    <span>Deadline: {getDaysUntilDeadline(projectDeadline)} days</span>
                                </div>
                            )}
                            <div className="flex items-center gap-2">
                                <FileText className="h-4 w-4 text-muted-foreground" />
                                <span>Status: Open for Bids</span>
                            </div>
                        </div>
                    </div>

                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                            <Tabs defaultValue="proposal" className="space-y-6">
                                <TabsList>
                                    <TabsTrigger value="proposal">Proposal</TabsTrigger>
                                    <TabsTrigger value="terms">Terms & Timeline</TabsTrigger>
                                    <TabsTrigger value="preview">Preview</TabsTrigger>
                                </TabsList>

                                <TabsContent value="proposal" className="space-y-6">
                                    {/* Bid Amount */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <FormField
                                            control={form.control}
                                            name="amount"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Your Bid Amount (IDR)</FormLabel>
                                                    <FormControl>
                                                        <div className="relative">
                                                            <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                                            <Input
                                                                type="number"
                                                                placeholder="50000000"
                                                                className="pl-10"
                                                                {...field}
                                                                onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                                                                disabled={isLoading}
                                                            />
                                                        </div>
                                                    </FormControl>
                                                    <p className="text-sm text-muted-foreground">
                                                        Suggested: {formatCurrency(projectBudget * 0.8)} - {formatCurrency(projectBudget * 1.1)}
                                                    </p>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        <FormField
                                            control={form.control}
                                            name="timeline"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Timeline (Days)</FormLabel>
                                                    <FormControl>
                                                        <div className="relative">
                                                            <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                                            <Input
                                                                type="number"
                                                                placeholder="30"
                                                                className="pl-10"
                                                                {...field}
                                                                onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                                                                disabled={isLoading}
                                                            />
                                                        </div>
                                                    </FormControl>
                                                    <p className="text-sm text-muted-foreground">
                                                        Estimated completion time
                                                    </p>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>

                                    {/* Proposal Message */}
                                    <FormField
                                        control={form.control}
                                        name="message"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Proposal Message</FormLabel>
                                                <FormControl>
                                                    <Textarea
                                                        placeholder="Describe your approach, qualifications, and why you're the best fit for this project. Include details about your process, timeline, and what makes your proposal unique..."
                                                        className="min-h-[200px]"
                                                        {...field}
                                                        disabled={isLoading}
                                                    />
                                                </FormControl>
                                                <p className="text-sm text-muted-foreground">
                                                    Be specific about your approach and what makes you the ideal choice.
                                                </p>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </TabsContent>

                                <TabsContent value="terms" className="space-y-6">
                                    {/* Common Terms */}
                                    <div>
                                        <h3 className="font-medium mb-3">Payment Terms & Conditions</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                            {commonTerms.map((term) => (
                                                <div key={term} className="flex items-center space-x-2">
                                                    <div
                                                        className={`w-4 h-4 border rounded cursor-pointer flex items-center justify-center ${
                                                            selectedTerms.includes(term)
                                                                ? 'bg-primary border-primary'
                                                                : 'border-muted-foreground'
                                                        }`}
                                                        onClick={() => toggleTerm(term)}
                                                    >
                                                        {selectedTerms.includes(term) && (
                                                            <CheckCircle className="h-3 w-3 text-primary-foreground" />
                                                        )}
                                                    </div>
                                                    <span className="text-sm">{term}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Custom Terms */}
                                    <div>
                                        <h3 className="font-medium mb-3">Custom Terms</h3>
                                        <div className="flex gap-2">
                                            <Input
                                                placeholder="Add custom term or condition..."
                                                value={customTerm}
                                                onChange={(e) => setCustomTerm(e.target.value)}
                                                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomTerm())}
                                                disabled={isLoading}
                                            />
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={addCustomTerm}
                                                disabled={!customTerm.trim()}
                                            >
                                                <Plus className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>

                                    {/* Selected Terms */}
                                    {selectedTerms.length > 0 && (
                                        <div>
                                            <h3 className="font-medium mb-3">Selected Terms ({selectedTerms.length})</h3>
                                            <div className="space-y-2">
                                                {selectedTerms.map((term, index) => (
                                                    <div key={index} className="flex items-center justify-between bg-muted/50 rounded-lg p-3">
                                                        <span className="text-sm">{term}</span>
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => removeTerm(term)}
                                                        >
                                                            <X className="h-3 w-3" />
                                                        </Button>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </TabsContent>

                                <TabsContent value="preview" className="space-y-6">
                                    <div className="bg-muted/50 rounded-lg p-6">
                                        <h3 className="font-medium mb-4">Bid Preview</h3>
                                        <div className="space-y-4">
                                            <div>
                                                <h4 className="text-sm font-medium text-muted-foreground">Amount</h4>
                                                <p className="text-lg font-bold">{formatCurrency(form.getValues().amount)}</p>
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-medium text-muted-foreground">Timeline</h4>
                                                <p>{form.getValues().timeline)} days</p>
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-medium text-muted-foreground">Proposal</h4>
                                                <p className="whitespace-pre-wrap">{form.getValues().message || "No proposal message"}</p>
                                            </div>
                                            {selectedTerms.length > 0 && (
                                                <div>
                                                    <h4 className="text-sm font-medium text-muted-foreground">Terms & Conditions</h4>
                                                    <ul className="list-disc list-inside space-y-1">
                                                        {selectedTerms.map((term, index) => (
                                                            <li key={index} className="text-sm">{term}</li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <Alert>
                                        <AlertCircle className="h-4 w-4" />
                                        <AlertDescription>
                                            By submitting this bid, you agree to complete the work according to the terms specified if accepted by the client.
                                        </AlertDescription>
                                    </Alert>
                                </TabsContent>
                            </Tabs>

                            {/* Submit Buttons */}
                            <div className="flex justify-end gap-4 pt-6 border-t">
                                {onCancel && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={onCancel}
                                        disabled={isLoading}
                                    >
                                        Cancel
                                    </Button>
                                )}
                                <Button
                                    type="submit"
                                    disabled={isLoading}
                                    size="lg"
                                >
                                    {isLoading ? (
                                        <>
                                            <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                                            Placing Bid...
                                        </>
                                    ) : (
                                        <>
                                            <Send className="mr-2 h-4 w-4" />
                                            Place Bid
                                        </>
                                    )}
                                </Button>
                            </div>
                        </form>
                    </Form>
                </CardContent>
            </Card>
        </div>
    );
}