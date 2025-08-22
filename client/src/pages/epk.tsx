import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { PublishedEPK } from "@/components/published-epk";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import type { EPK } from "@shared/schema";

export default function EPKPage() {
  const { slug } = useParams();
  const [, setLocation] = useLocation();

  const { data: epk, isLoading, error } = useQuery({
    queryKey: ["/api/epks/slug", slug],
    queryFn: async () => {
      const response = await fetch(`/api/epks/slug/${slug}`);
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('EPK not found');
        }
        throw new Error('Failed to load EPK');
      }
      return response.json() as Promise<EPK>;
    },
    enabled: !!slug,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center space-x-2 text-muted-foreground">
          <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span>Loading EPK...</span>
        </div>
      </div>
    );
  }

  if (error || !epk) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="flex mb-4 gap-2">
              <AlertCircle className="h-8 w-8 text-destructive" />
              <h1 className="text-2xl font-bold text-foreground">EPK Not Found</h1>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              The EPK you're looking for doesn't exist or is not published.
            </p>
            <button 
              onClick={() => setLocation('/')}
              className="mt-4 text-primary hover:text-primary/80 underline text-sm"
            >
              Go back to homepage
            </button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!epk.isPublished) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="flex mb-4 gap-2">
              <AlertCircle className="h-8 w-8 text-yellow-500" />
              <h1 className="text-2xl font-bold text-foreground">EPK Not Published</h1>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              This EPK is not published yet and cannot be viewed publicly.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <PublishedEPK epk={epk} />;
}
