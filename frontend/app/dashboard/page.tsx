"use client"

import { useSearchParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import DashboardContent from "@/components/dashboard/dashboard-content"

export default function DashboardPage() {
    const searchParams = useSearchParams()
    const router = useRouter()
    const locality = searchParams.get("locality")
    
    // Set 'any' type for the data structure coming from localStorage
    const [analysis, setAnalysis] = useState<any>(null) 
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!locality) {
            router.push("/")
            return;
        }

        // 1. Retrieve the analysis data saved in localStorage by the LandingPage (page.tsx)
        const storedData = localStorage.getItem("analysisData");

        if (storedData) {
            try {
                const data = JSON.parse(storedData);
                if (data.error) {
                    setError(data.error);
                } else {
                    setAnalysis(data);
                }
            } catch (e) {
                console.error("Error parsing stored data from localStorage:", e);
                setError("Error loading analysis data from storage.");
            }
        } else {
            // This happens if the user navigates directly or storage failed
            console.error("No analysis data found in localStorage. Redirecting.");
            router.push("/");
            return;
        }

        setIsLoading(false);
        
    }, [locality, router]);

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <div className="sticky top-0 z-10 bg-card/80 backdrop-blur-sm border-b border-border">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
                    <div>
                        <Button variant="ghost" size="sm" onClick={() => router.push("/")} className="mb-2">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back
                        </Button>
                        <h1 className="text-3xl font-bold text-foreground">
                            Market Analysis: <span className="text-primary">{locality}</span>
                        </h1>
                    </div>
                </div>
            </div>

            {/* Error and Loading States */}
            {isLoading && <div className="p-8 text-center text-xl">Loading...</div>}
            {error && <div className="p-8 text-center text-red-500 text-xl">{error}</div>}
            
            {/* Content (Renders only if analysis data is present) */}
            {!isLoading && !error && analysis && (
                <DashboardContent locality={locality} isLoading={isLoading} analysis={analysis} />
            )}
        </div>
    )
}