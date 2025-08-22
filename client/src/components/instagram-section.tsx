import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Instagram, 
  ExternalLink, 
  Users, 
  Heart, 
  MessageCircle,
  Edit,
  Loader2,
  AlertCircle
} from "lucide-react";
import type { EPKSection, InstagramPost } from "@shared/schema";

interface InstagramSectionProps {
  section: EPKSection;
  epk: any;
  onEdit?: (sectionId: string, updates: Partial<EPKSection['data']>) => void;
}

export function InstagramSection({ section, epk, onEdit }: InstagramSectionProps) {
  const [showEditModal, setShowEditModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [editData, setEditData] = useState(section.data);
  const instagramData = section.data.instagram;

  const handleSave = () => {
    if (onEdit) {
      onEdit(section.id, editData);
    }
    setShowEditModal(false);
  };

  const fetchInstagramData = async (username: string) => {
    setLoading(true);
    try {
      // In a real implementation, you would call Instagram Basic Display API
      // For now, we'll simulate the behavior
      // For demo purposes, we'll note that Instagram requires proper API integration
      setTimeout(() => {
        setEditData(prev => ({
          ...prev,
          instagram: {
            username,
            isPublic: false,
            profileData: {
              displayName: username,
              followers: 0,
              following: 0,
              bio: "Connect to see profile data",
              profileImage: ""
            },
            posts: []
          }
        }));
        setLoading(false);
      }, 1000);
    } catch (error) {
      setLoading(false);
    }
  };

  if (!instagramData?.username) {
    return (
      <Card className="relative group">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Instagram className="h-5 w-5" />
            Instagram Integration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Instagram className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-4">Connect your Instagram account to showcase your posts</p>
            <Button onClick={() => setShowEditModal(true)}>
              <Instagram className="h-4 w-4 mr-2" />
              Connect Instagram
            </Button>
          </div>
        </CardContent>
        
        {onEdit && (
          <Button
            variant="outline"
            size="sm"
            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={() => setShowEditModal(true)}
          >
            <Edit className="h-4 w-4" />
          </Button>
        )}

        <InstagramEditModal
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
          editData={editData}
          setEditData={setEditData}
          onSave={handleSave}
          onFetch={fetchInstagramData}
          loading={loading}
        />
      </Card>
    );
  }

  return (
    <Card className="relative group">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Instagram className="h-5 w-5" />
          Instagram
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Profile Header */}
        <div className="flex items-center gap-4 mb-6">
          <img
            src={instagramData.profileData?.profileImage}
            alt={instagramData.username}
            className="w-16 h-16 rounded-full"
          />
          <div className="flex-1">
            <h3 className="font-semibold text-lg">@{instagramData.username}</h3>
            {instagramData.profileData && (
              <>
                <p className="text-sm text-muted-foreground">{instagramData.profileData.displayName}</p>
                <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                  <span className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    {instagramData.profileData.followers.toLocaleString()} followers
                  </span>
                </div>
              </>
            )}
          </div>
          <Button variant="outline" size="sm" asChild>
            <a href={`https://instagram.com/${instagramData.username}`} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4 mr-2" />
              Visit Profile
            </a>
          </Button>
        </div>

        {/* Bio */}
        {instagramData.profileData?.bio && (
          <p className="text-sm mb-6">{instagramData.profileData.bio}</p>
        )}

        {/* Posts Grid */}
        {instagramData.isPublic && instagramData.posts ? (
          <div>
            <h4 className="font-medium mb-4">Recent Posts</h4>
            <div className="grid grid-cols-3 gap-2">
              {instagramData.posts.slice(0, 9).map((post) => (
                <a
                  key={post.id}
                  href={post.permalink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative group aspect-square overflow-hidden rounded-lg"
                >
                  <img
                    src={post.imageUrl}
                    alt={post.caption}
                    className="w-full h-full object-cover transition-transform group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-colors flex items-center justify-center">
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity text-white text-sm flex items-center gap-2">
                      <Heart className="h-4 w-4" />
                      {post.likes}
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-6">
            <AlertCircle className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
            <p className="text-muted-foreground">This account is private</p>
            <Button variant="outline" size="sm" className="mt-3" asChild>
              <a href={`https://instagram.com/${instagramData.username}`} target="_blank" rel="noopener noreferrer">
                View on Instagram
              </a>
            </Button>
          </div>
        )}
      </CardContent>

      {onEdit && (
        <Button
          variant="outline"
          size="sm"
          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={() => setShowEditModal(true)}
        >
          <Edit className="h-4 w-4" />
        </Button>
      )}

      <InstagramEditModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        editData={editData}
        setEditData={setEditData}
        onSave={handleSave}
        onFetch={fetchInstagramData}
        loading={loading}
      />
    </Card>
  );
}

interface InstagramEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  editData: any;
  setEditData: (data: any) => void;
  onSave: () => void;
  onFetch: (username: string) => void;
  loading: boolean;
}

function InstagramEditModal({ 
  isOpen, 
  onClose, 
  editData, 
  setEditData, 
  onSave, 
  onFetch, 
  loading 
}: InstagramEditModalProps) {
  const [username, setUsername] = useState(editData.instagram?.username || '');

  const handleFetch = () => {
    if (username.trim()) {
      onFetch(username.trim());
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Instagram Integration</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div>
            <Label htmlFor="username">Instagram Username</Label>
            <div className="flex gap-2 mt-2">
              <Input
                id="username"
                placeholder="Enter Instagram username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={loading}
              />
              <Button 
                onClick={handleFetch} 
                disabled={!username.trim() || loading}
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  'Connect'
                )}
              </Button>
            </div>
          </div>

          {loading && (
            <div className="space-y-3">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <div className="grid grid-cols-3 gap-2">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="aspect-square" />
                ))}
              </div>
            </div>
          )}

          {editData.instagram && (
            <div className="p-4 border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Instagram className="h-4 w-4" />
                <span className="font-medium">@{editData.instagram.username}</span>
                <Badge variant={editData.instagram.isPublic ? "default" : "secondary"}>
                  {editData.instagram.isPublic ? "Public" : "Private"}
                </Badge>
              </div>
              {editData.instagram.profileData && (
                <p className="text-sm text-muted-foreground">
                  {editData.instagram.profileData.followers.toLocaleString()} followers
                </p>
              )}
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={onSave} disabled={!editData.instagram}>
              Save Changes
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}