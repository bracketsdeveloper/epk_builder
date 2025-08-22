import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PhoneInput } from "@/components/ui/phone-input";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Edit3, Save, X } from "lucide-react";
import { Header } from "@/components/layout/header";

export default function ProfilePage() {
  const { user, updateProfile, sendOTP, isUpdatingProfile, isSendingOTP } = useAuth();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [newPhoneNumber, setNewPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [showOtpInput, setShowOtpInput] = useState(false);

  const handleSaveProfile = async () => {
    try {
      await updateProfile({ name });
      toast({
        title: "Profile Updated",
        description: "Your profile has been updated successfully.",
      });
      setIsEditing(false);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update profile",
        variant: "destructive",
      });
    }
  };

  const handleSendPasswordChangeOtp = async () => {
    if (!newPhoneNumber) {
      toast({
        title: "Error",
        description: "Please enter your new phone number",
        variant: "destructive",
      });
      return;
    }

    try {
      await sendOTP({ phoneNumber: newPhoneNumber });
      toast({
        title: "OTP Sent",
        description: "Check your new phone number for the verification code",
      });
      setShowOtpInput(true);
    } catch (error: any) {
      toast({
        title: "Error", 
        description: error.message || "Failed to send OTP",
        variant: "destructive",
      });
    }
  };

  const handleChangePassword = () => {
    // This would implement actual password change logic
    toast({
      title: "Feature Coming Soon",
      description: "Password change functionality will be available soon.",
    });
    setIsChangingPassword(false);
    setShowOtpInput(false);
    setNewPhoneNumber("");
    setOtp("");
  };

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container max-w-2xl mx-auto pt-8 pb-16">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Profile Settings</h1>
          <p className="text-muted-foreground">
            Manage your account settings and preferences
          </p>
        </div>

        <div className="space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Basic Information
                {!isEditing && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsEditing(true)}
                  >
                    <Edit3 className="h-4 w-4 mr-2" />
                    Edit
                  </Button>
                )}
              </CardTitle>
              <CardDescription>
                Your personal information and display preferences
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  {isEditing ? (
                    <Input
                      id="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                    />
                  ) : (
                    <div className="p-2 border rounded-md bg-muted">
                      {user.name || "Not set"}
                    </div>
                  )}
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <div className="p-2 border rounded-md bg-muted">
                    {user.phoneNumber}
                  </div>
                </div>
              </div>

              {/* Onboarding Information */}
              {user.hasCompletedOnboarding && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Artist Type</Label>
                    <div className="p-2 border rounded-md bg-muted">
                      {user.artistType || "Not set"}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Performance Type</Label>
                    <div className="p-2 border rounded-md bg-muted">
                      {user.performanceType || "Not set"}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Stage Name</Label>
                    <div className="p-2 border rounded-md bg-muted">
                      {user.stageName || "Not set"}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>EPK Management</Label>
                    <div className="p-2 border rounded-md bg-muted">
                      {user.epkManagementType === "self" && "Self-managed"}
                      {user.epkManagementType === "both" && "Shared management"}
                      {user.epkManagementType === "manager" && "Manager-only"}
                      {!user.epkManagementType && "Not set"}
                    </div>
                  </div>
                </div>
              )}

              {isEditing && (
                <div className="flex gap-2">
                  <Button
                    onClick={handleSaveProfile}
                    disabled={isUpdatingProfile}
                  >
                    {isUpdatingProfile ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4 mr-2" />
                        Save Changes
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsEditing(false);
                      setName(user.name || "");
                    }}
                  >
                    <X className="h-4 w-4 mr-2" />
                    Cancel
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Security */}
          <Card>
            <CardHeader>
              <CardTitle>Security</CardTitle>
              <CardDescription>
                Manage your account security and authentication
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {!isChangingPassword ? (
                <Button
                  onClick={() => setIsChangingPassword(true)}
                  variant="outline"
                >
                  Change Phone Number
                </Button>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>New Phone Number</Label>
                    <PhoneInput
                      value={newPhoneNumber}
                      onChange={setNewPhoneNumber}
                      placeholder="Enter new phone number"
                    />
                  </div>

                  {showOtpInput && (
                    <div className="space-y-2">
                      <Label htmlFor="otp">Verification Code</Label>
                      <Input
                        id="otp"
                        type="text"
                        placeholder="Enter OTP"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        maxLength={6}
                      />
                    </div>
                  )}

                  <div className="flex gap-2">
                    {!showOtpInput ? (
                      <Button
                        onClick={handleSendPasswordChangeOtp}
                        disabled={isSendingOTP}
                      >
                        {isSendingOTP ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Sending OTP...
                          </>
                        ) : (
                          "Send Verification Code"
                        )}
                      </Button>
                    ) : (
                      <Button onClick={handleChangePassword}>
                        Verify & Change
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      onClick={() => {
                        setIsChangingPassword(false);
                        setShowOtpInput(false);
                        setNewPhoneNumber("");
                        setOtp("");
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}