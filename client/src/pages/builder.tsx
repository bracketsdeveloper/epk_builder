import { useParams } from "wouter";
import { EPKBuilder } from "@/components/epk-builder";
import { NewEPKEditor } from "@/components/new-epk-editor";
import { ThreePanelEPKEditor } from "@/components/three-panel-epk-editor";
import { useEPK } from "@/hooks/use-epk";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";

export default function Builder() {
  const { id } = useParams();
  const { data: epk, isLoading, error } = useEPK(id);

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
              The EPK you're looking for doesn't exist or you don't have access to it.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Use the three-panel EPK editor with the requested layout
  return <ThreePanelEPKEditor epk={epk} />;
}
