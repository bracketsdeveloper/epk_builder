import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Plus, MoreVertical, Eye, Edit, Trash2, ExternalLink, User, LogOut, Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import type { EPK } from "@shared/schema";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [_, setLocation] = useLocation();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newEPKData, setNewEPKData] = useState({
    artistName: "",
    artistType: "",
    slug: "",
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch user's EPKs
  const { data: epks = [], isLoading: isLoadingEPKs } = useQuery({
    queryKey: ["/api/epks"],
  });

  // Fetch artist types
  const { data: artistTypes = {} } = useQuery({
    queryKey: ["/api/artist-types"],
  });

  // Create EPK mutation
  const createEPKMutation = useMutation({
    mutationFn: async (data: typeof newEPKData) => {
      // Generate default theme and sections based on artist type
      const artistTypeConfig = artistTypes[data.artistType as keyof typeof artistTypes];
      const defaultTheme = {
        name: "Modern",
        primaryColor: "#3b82f6",
        headingFont: "Inter",
        bodyFont: "Inter",
        spacing: "normal",
        borderRadius: 8,
      };
      
      const defaultSections = artistTypeConfig?.sections?.map((sectionType: string, index: number) => ({
        id: `section-${index}`,
        type: sectionType,
        order: index,
        data: {
          title: sectionType.charAt(0).toUpperCase() + sectionType.slice(1).replace('-', ' '),
          content: "",
        },
      })) || [];

      const response = await apiRequest("/api/epks", "POST", {
        ...data,
        theme: defaultTheme,
        sections: defaultSections,
        isPublished: false,
        seoEnabled: true,
        analyticsEnabled: true,
      });
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/epks"] });
      setIsCreateDialogOpen(false);
      setNewEPKData({ artistName: "", artistType: "", slug: "" });
      toast({
        title: "Success",
        description: "EPK created successfully!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create EPK",
        variant: "destructive",
      });
    },
  });

  // Delete EPK mutation
  const deleteEPKMutation = useMutation({
    mutationFn: async (epkId: string) => {
      const response = await apiRequest(`/api/epks/${epkId}`, "DELETE");
      return response.ok;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/epks"] });
      toast({
        title: "Success",
        description: "EPK deleted successfully!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete EPK",
        variant: "destructive",
      });
    },
  });

  const handleCreateEPK = () => {
    if (!newEPKData.artistName || !newEPKData.artistType || !newEPKData.slug) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }

    createEPKMutation.mutate(newEPKData);
  };

  const handleLogout = async () => {
    try {
      await logout();
      toast({
        title: "Success",
        description: "Logged out successfully!",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to logout",
        variant: "destructive",
      });
    }
  };

  const generateSlug = (artistName: string) => {
    return artistName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">EPK Builder</h1>
              <p className="text-sm text-gray-600">Welcome back, {user?.name || user?.phoneNumber}!</p>
            </div>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                  <User className="h-4 w-4 mr-2" />
                  Account
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Your EPKs</h2>
            <p className="text-gray-600">Create and manage your electronic press kits</p>
          </div>
          
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create New EPK
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New EPK</DialogTitle>
                <DialogDescription>
                  Set up your new electronic press kit
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4">
                <div>
                  <Label htmlFor="artistName">Artist/Professional Name</Label>
                  <Input
                    id="artistName"
                    value={newEPKData.artistName}
                    onChange={(e) => {
                      const name = e.target.value;
                      setNewEPKData(prev => ({
                        ...prev,
                        artistName: name,
                        slug: generateSlug(name),
                      }));
                    }}
                    placeholder="Your name or brand"
                  />
                </div>
                
                <div>
                  <Label htmlFor="artistType">Profession Type</Label>
                  <Select
                    value={newEPKData.artistType}
                    onValueChange={(value) => setNewEPKData(prev => ({ ...prev, artistType: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select your profession" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(artistTypes).map(([key, type]: [string, any]) => (
                        <SelectItem key={key} value={key}>
                          {type.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="slug">URL Slug</Label>
                  <Input
                    id="slug"
                    value={newEPKData.slug}
                    onChange={(e) => setNewEPKData(prev => ({ ...prev, slug: e.target.value }))}
                    placeholder="your-epk-url"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Your EPK will be available at: yoursite.com/epk/{newEPKData.slug}
                  </p>
                </div>
              </div>
              
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateEPK} disabled={createEPKMutation.isPending}>
                  {createEPKMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    "Create EPK"
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* EPKs Grid */}
        {isLoadingEPKs ? (
          <div className="text-center py-12">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Loading your EPKs...</p>
          </div>
        ) : epks.length === 0 ? (
          <div className="text-center py-12">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
              <h3 className="text-lg font-medium text-gray-900 mb-2">No EPKs yet</h3>
              <p className="text-gray-600 mb-4">Create your first electronic press kit to get started</p>
              <Button onClick={() => setIsCreateDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Your First EPK
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {epks.map((epk: EPK) => (
              <Card key={epk.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{epk.artistName}</CardTitle>
                      <CardDescription>
                        {artistTypes[epk.artistType as keyof typeof artistTypes]?.name}
                      </CardDescription>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setLocation(`/builder/${epk.id}`)}>
                          <Edit className="h-4 w-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        {epk.isPublished && (
                          <DropdownMenuItem onClick={() => window.open(`/epk/${epk.slug}`, '_blank')}>
                            <ExternalLink className="h-4 w-4 mr-2" />
                            View Live
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem 
                          className="text-red-600"
                          onClick={() => deleteEPKMutation.mutate(epk.id)}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <div className="flex items-center gap-2 mb-3">
                    <Badge variant={epk.isPublished ? "default" : "secondary"}>
                      {epk.isPublished ? "Published" : "Draft"}
                    </Badge>
                    <span className="text-xs text-gray-500">
                      /{epk.slug}
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-600">
                    {epk.sections?.length || 0} sections
                  </p>
                  
                  {epk.updatedAt && (
                    <p className="text-xs text-gray-500 mt-2">
                      Updated {new Date(epk.updatedAt).toLocaleDateString()}
                    </p>
                  )}
                </CardContent>
                
                <CardFooter>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => setLocation(`/builder/${epk.id}`)}
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    Edit EPK
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}