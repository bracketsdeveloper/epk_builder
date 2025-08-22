import { Request, Response, NextFunction } from "express";
import { storage } from "./storage";
import { insertUserSchema, insertOTPSchema } from "@shared/schema";
import { z } from "zod";

interface AuthRequest extends Request {
  session: any;
  user?: any;
}

// Simple OTP generation (in production, use a proper service like Twilio)
function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Session middleware to check authentication
export async function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const userId = req.session?.userId;
  
  if (!userId) {
    return res.status(401).json({ message: "Authentication required" });
  }

  try {
    const user = await storage.getUser(userId);
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("Auth middleware error:", error);
    res.status(500).json({ message: "Server error" });
  }
}

// Get current user info
export async function getCurrentUser(req: AuthRequest, res: Response) {
  const userId = req.session?.userId;
  
  if (!userId) {
    return res.status(401).json({ message: "Not authenticated" });
  }

  try {
    const user = await storage.getUser(userId);
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    res.json(user);
  } catch (error) {
    console.error("Get current user error:", error);
    res.status(500).json({ message: "Server error" });
  }
}

// Send OTP to phone number
export async function sendOTP(req: Request, res: Response) {
  try {
    const { phoneNumber } = req.body;
    
    if (!phoneNumber) {
      return res.status(400).json({ message: "Phone number is required" });
    }

    // Generate OTP
    const code = generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Store OTP in database
    await storage.createOTP({
      phoneNumber,
      code,
      expiresAt,
    });

    // In production, send SMS via Twilio or similar service
    console.log(`OTP for ${phoneNumber}: ${code}`);
    
    res.json({ 
      message: "OTP sent successfully",
      // In development, return the OTP for testing
      ...(process.env.NODE_ENV === "development" && { otp: code })
    });
  } catch (error) {
    console.error("Send OTP error:", error);
    res.status(500).json({ message: "Failed to send OTP" });
  }
}

// Verify OTP and login/signup
export async function verifyOTP(req: AuthRequest, res: Response) {
  try {
    const { phoneNumber, code, name } = req.body;
    
    if (!phoneNumber || !code) {
      return res.status(400).json({ message: "Phone number and OTP are required" });
    }

    // Verify OTP
    const otpRecord = await storage.getValidOTP(phoneNumber, code);
    if (!otpRecord) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    // Mark OTP as used
    await storage.markOTPAsUsed(otpRecord.id);

    // Check if user exists
    let user = await storage.getUserByPhone(phoneNumber);
    
    if (!user) {
      // Create new user
      user = await storage.createUser({
        phoneNumber,
        name: name || null,
        isVerified: true,
      });
    } else if (!user.isVerified) {
      // Mark existing user as verified
      user = await storage.updateUser(user.id, { isVerified: true });
    }

    // Create session
    req.session.userId = user!.id;
    
    res.json({ 
      message: "Login successful",
      user: user!
    });
  } catch (error) {
    console.error("Verify OTP error:", error);
    res.status(500).json({ message: "Failed to verify OTP" });
  }
}

// Logout
export async function logout(req: AuthRequest, res: Response) {
  req.session.destroy((err: any) => {
    if (err) {
      console.error("Logout error:", err);
      return res.status(500).json({ message: "Failed to logout" });
    }
    res.json({ message: "Logout successful" });
  });
}

// Update user profile
export async function updateProfile(req: AuthRequest, res: Response) {
  try {
    const userId = req.user.id;
    const { name } = req.body;

    const user = await storage.updateUser(userId, { name });
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({ message: "Failed to update profile" });
  }
}

// Complete onboarding
export async function completeOnboarding(req: AuthRequest, res: Response) {
  try {
    const userId = req.user.id;
    const { artistType, performanceType, stageName, epkManagementType } = req.body;

    if (!artistType || !performanceType || !stageName || !epkManagementType) {
      return res.status(400).json({ message: "All onboarding fields are required" });
    }

    const user = await storage.updateUser(userId, {
      artistType,
      performanceType,
      stageName,
      epkManagementType,
      hasCompletedOnboarding: true,
    });
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ message: "Onboarding completed successfully", user });
  } catch (error) {
    console.error("Complete onboarding error:", error);
    res.status(500).json({ message: "Failed to complete onboarding" });
  }
}