import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, boolean, timestamp, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Session storage table for authentication
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Users table for authentication
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  phoneNumber: varchar("phone_number").unique().notNull(),
  name: text("name"),
  isVerified: boolean("is_verified").default(false),
  // Onboarding data
  artistType: text("artist_type"),
  performanceType: text("performance_type"), // solo or group
  stageName: text("stage_name"),
  epkManagementType: text("epk_management_type"), // self, both, manager
  hasCompletedOnboarding: boolean("has_completed_onboarding").default(false),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

// OTP verification table
export const otpVerifications = pgTable("otp_verifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  phoneNumber: varchar("phone_number").notNull(),
  code: varchar("code").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  isUsed: boolean("is_used").default(false),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const epks = pgTable("epks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  artistName: text("artist_name").notNull(),
  artistType: text("artist_type").notNull(),
  slug: text("slug").notNull().unique(),
  theme: jsonb("theme").notNull().$type<{
    name?: string;
    primaryColor?: string;
    fontFamily?: string;
    fontSize?: number;
    spacing?: string;
    borderRadius?: number;
    sectionPadding?: number;
    sectionMargin?: number;
    layout?: {
      sectionsPerRow?: number;
      sectionWidths?: number[];
      layoutPreset?: 'single' | 'two-column' | 'three-column' | 'four-column' | 'custom' | 'masonry' | 'grid-2x2' | 'grid-3x3' | 'asymmetric';
      gridGap?: number;
      containerMaxWidth?: string;
      rowHeight?: string;
    };
  }>(),
  sections: jsonb("sections").notNull().$type<EPKSection[]>(),
  isPublished: boolean("is_published").default(false),
  seoEnabled: boolean("seo_enabled").default(true),
  analyticsEnabled: boolean("analytics_enabled").default(true),
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

export const mediaFiles = pgTable("media_files", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  filename: text("filename").notNull(),
  originalName: text("original_name").notNull(),
  mimeType: text("mime_type").notNull(),
  size: text("size").notNull(),
  url: text("url").notNull(),
  epkId: varchar("epk_id").references(() => epks.id),
  userId: varchar("user_id").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const epkViews = pgTable("epk_views", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  epkId: varchar("epk_id").notNull().references(() => epks.id),
  viewerIP: text("viewer_ip"),
  userAgent: text("user_agent"),
  referrer: text("referrer"),
  viewedAt: timestamp("viewed_at").default(sql`now()`),
});

// Instagram integration types
export interface InstagramPost {
  id: string;
  imageUrl: string;
  caption: string;
  likes: number;
  timestamp: string;
  permalink: string;
}

export interface InstagramData {
  username: string;
  isPublic: boolean;
  profileData?: {
    displayName: string;
    followers: number;
    following: number;
    bio: string;
    profileImage: string;
  };
  posts?: InstagramPost[];
}

// Custom section builder types
export interface CustomComponent {
  id: string;
  type: string;
  data: Record<string, any>;
  styling: {
    width: string;
    height: string;
    padding: string;
    margin: string;
    backgroundColor: string;
    textColor: string;
    borderRadius: string;
    border: string;
  };
  position: {
    x: number;
    y: number;
  };
}

// Layout configuration types
export interface LayoutConfig {
  type: 'single' | 'two-column' | 'three-column' | 'grid' | 'masonry' | 'custom';
  columns?: number;
  spacing?: string;
  sectionsPerRow?: number;
  columnWidths?: string[];
  alignment?: 'left' | 'center' | 'right';
  verticalAlignment?: 'top' | 'center' | 'bottom';
}

// EPK Section Type
export interface EPKSection {
  id: string;
  type: string;
  order: number;
  data: {
    title?: string;
    content?: string;
    images?: string[];
    videoItems?: VideoItem[];
    musicTracks?: MusicTrack[];
    buttons?: ButtonItem[];
    backgroundColor?: string;
    textColor?: string;
    layout?: string;
    customData?: Record<string, any>;
    // Instagram integration
    instagram?: InstagramData;
    // Custom section builder
    customComponents?: CustomComponent[];
    // Layout configuration
    layoutConfig?: LayoutConfig;
    // Enhanced fields for various section types
    albums?: Array<{
      title: string;
      year: string;
      description: string;
      coverImage: string;
      spotifyUrl?: string;
      appleUrl?: string;
    }>;
    shows?: Array<{
      title: string;
      date: string;
      venue: string;
      location: string;
      description?: string;
      ticketUrl?: string;
      image?: string;
    }>;
    articles?: Array<{
      title: string;
      publication: string;
      date: string;
      url: string;
      excerpt: string;
      image?: string;
    }>;
    assets?: Array<{
      title: string;
      type: string;
      description: string;
      url: string;
    }>;
    tracks?: Array<{
      title: string;
      artist: string;
      audioUrl: string;
      duration: string;
      coverImage?: string;
    }>;
    videosList?: Array<{
      title: string;
      url: string;
      type: string;
      description: string;
      thumbnail?: string;
    }>;
    items?: Array<{
      title: string;
      category: string;
      description: string;
      image: string;
    }>;
    social?: Record<string, string>;
    platforms?: Record<string, string>;
    contact?: Record<string, string>;
    // Cross-section components for enhanced sections
    crossSectionComponents?: Array<{
      id: string;
      type: string;
      fromArtistType: string;
      data: Record<string, any>;
      addedAt: string;
    }>;
    // Layout configuration for flexible sections
    sectionLayout?: {
      width: number; // percentage or custom width
      height?: string;
      position?: { row: number; col: number };
      responsive?: {
        mobile?: { width: number; order?: number };
        tablet?: { width: number; order?: number };
      };
    };
  };
}

export interface InstagramPost {
  id: string;
  imageUrl: string;
  caption: string;
  likes: number;
  timestamp: string;
  permalink: string;
}

export interface CustomComponent {
  id: string;
  type: string;
  data: Record<string, any>;
  styling: {
    width: string;
    height: string;
    padding: string;
    margin: string;
    backgroundColor: string;
    textColor: string;
    borderRadius: string;
    border: string;
  };
  position: {
    x: number;
    y: number;
  };
}

export interface VideoItem {
  id: string;
  title: string;
  url: string;
  type: 'youtube' | 'vimeo' | 'upload';
  thumbnail?: string;
  description?: string;
}

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  url: string;
  duration?: string;
  album?: string;
  coverArt?: string;
  type: 'upload' | 'spotify' | 'soundcloud' | 'bandcamp';
}

export interface ButtonItem {
  id: string;
  text: string;
  url: string;
  style: 'primary' | 'secondary' | 'outline';
  icon?: string;
}

// Artist Types Configuration
export const ARTIST_TYPES = {
  'musical-arts': {
    name: 'Musical Arts',
    icon: 'fa-music',
    color: 'from-primary-500 to-secondary-500',
    sections: ['hero', 'about', 'music-player', 'discography', 'videos', 'live-shows', 'press-coverage', 'media-kit', 'instagram', 'custom-section', 'contact']
  },
  'performance-arts': {
    name: 'Performance Arts', 
    icon: 'fa-theater-masks',
    color: 'from-emerald-500 to-teal-500',
    sections: ['hero', 'about', 'performances', 'videos', 'reviews', 'resume', 'showreel', 'instagram', 'custom-section', 'contact']
  },
  'fine-arts': {
    name: 'Fine Arts',
    icon: 'fa-palette', 
    color: 'from-purple-500 to-pink-500',
    sections: ['hero', 'about', 'portfolio', 'exhibitions', 'collections', 'press', 'instagram', 'custom-section', 'contact']
  },
  'lensography': {
    name: 'Lensography',
    icon: 'fa-camera',
    color: 'from-blue-500 to-cyan-500', 
    sections: ['hero', 'about', 'portfolio', 'services', 'clients', 'equipment', 'pricing', 'instagram', 'custom-section', 'contact']
  },
  'culinary-arts': {
    name: 'Culinary Arts',
    icon: 'fa-utensils',
    color: 'from-orange-500 to-red-500',
    sections: ['hero', 'about', 'menu', 'experience', 'awards', 'press', 'instagram', 'custom-section', 'contact']
  },
  'fashion-arts': {
    name: 'Fashion Arts',
    icon: 'fa-tshirt', 
    color: 'from-pink-500 to-rose-500',
    sections: ['hero', 'about', 'collections', 'lookbook', 'runway', 'press', 'stockists', 'instagram', 'custom-section', 'contact']
  },
  'linguistics': {
    name: 'Linguistics',
    icon: 'fa-language',
    color: 'from-indigo-500 to-blue-500',
    sections: ['hero', 'about', 'publications', 'research', 'speaking', 'education', 'instagram', 'custom-section', 'contact']
  },
  'athletics': {
    name: 'Athletics', 
    icon: 'fa-running',
    color: 'from-green-500 to-emerald-500',
    sections: ['hero', 'about', 'achievements', 'stats', 'training', 'sponsors', 'instagram', 'custom-section', 'contact']
  },
  'health-fitness': {
    name: 'Health & Fitness',
    icon: 'fa-heartbeat',
    color: 'from-red-500 to-pink-500', 
    sections: ['hero', 'about', 'services', 'testimonials', 'certifications', 'programs', 'instagram', 'custom-section', 'contact']
  },
  'education': {
    name: 'Education',
    icon: 'fa-graduation-cap',
    color: 'from-blue-500 to-indigo-500',
    sections: ['hero', 'about', 'curriculum', 'experience', 'publications', 'courses', 'instagram', 'custom-section', 'contact']
  },
  'home-improvement': {
    name: 'Home Improvement', 
    icon: 'fa-hammer',
    color: 'from-yellow-500 to-orange-500',
    sections: ['hero', 'about', 'projects', 'services', 'testimonials', 'gallery', 'instagram', 'custom-section', 'contact']
  },
  'care': {
    name: 'Care',
    icon: 'fa-hands-helping',
    color: 'from-teal-500 to-green-500',
    sections: ['hero', 'about', 'services', 'testimonials', 'qualifications', 'approach', 'instagram', 'custom-section', 'contact']
  },
  'medicine': {
    name: 'Medicine/Doctors',
    icon: 'fa-stethoscope', 
    color: 'from-blue-500 to-teal-500',
    sections: ['hero', 'about', 'specialties', 'experience', 'education', 'publications', 'instagram', 'custom-section', 'contact']
  },
  'gaming': {
    name: 'Gaming',
    icon: 'fa-gamepad',
    color: 'from-indigo-500 to-purple-500', 
    sections: ['hero', 'about', 'games', 'achievements', 'streaming', 'tournaments', 'sponsors', 'instagram', 'custom-section', 'contact']
  },
  'planning-management': {
    name: 'Planning & Management',
    icon: 'fa-clipboard-list',
    color: 'from-gray-500 to-blue-500',
    sections: ['hero', 'about', 'services', 'portfolio', 'testimonials', 'methodology', 'instagram', 'custom-section', 'contact']
  }
} as const;

export const insertEPKSchema = createInsertSchema(epks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  publishedAt: true,
});

export const insertMediaFileSchema = createInsertSchema(mediaFiles).omit({
  id: true,
  createdAt: true,
});

export const insertEPKViewSchema = createInsertSchema(epkViews).omit({
  id: true,
  viewedAt: true,
});

// Define relations
export const usersRelations = relations(users, ({ many }) => ({
  epks: many(epks),
  mediaFiles: many(mediaFiles),
}));

export const epksRelations = relations(epks, ({ one, many }) => ({
  user: one(users, {
    fields: [epks.userId],
    references: [users.id],
  }),
  mediaFiles: many(mediaFiles),
  views: many(epkViews),
}));

export const mediaFilesRelations = relations(mediaFiles, ({ one }) => ({
  epk: one(epks, {
    fields: [mediaFiles.epkId],
    references: [epks.id],
  }),
  user: one(users, {
    fields: [mediaFiles.userId],
    references: [users.id],
  }),
}));

export const epkViewsRelations = relations(epkViews, ({ one }) => ({
  epk: one(epks, {
    fields: [epkViews.epkId],
    references: [epks.id],
  }),
}));

// Add new schemas for auth
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertOTPSchema = createInsertSchema(otpVerifications).omit({
  id: true,
  createdAt: true,
});

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type OTPVerification = typeof otpVerifications.$inferSelect;
export type InsertOTP = z.infer<typeof insertOTPSchema>;
export type EPK = typeof epks.$inferSelect;
export type InsertEPK = z.infer<typeof insertEPKSchema>;
export type MediaFile = typeof mediaFiles.$inferSelect;
export type InsertMediaFile = z.infer<typeof insertMediaFileSchema>;
export type EPKView = typeof epkViews.$inferSelect;
export type InsertEPKView = z.infer<typeof insertEPKViewSchema>;
