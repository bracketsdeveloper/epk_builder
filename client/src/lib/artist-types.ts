export const ARTIST_TYPES = {
  'musical-arts': {
    name: 'Musical Arts',
    icon: 'fa-music',
    color: 'from-primary-500 to-secondary-500',
    sections: ['hero', 'about', 'music-player', 'discography', 'videos', 'live-shows', 'press-coverage', 'media-kit', 'contact']
  },
  'performance-arts': {
    name: 'Performance Arts', 
    icon: 'fa-theater-masks',
    color: 'from-emerald-500 to-teal-500',
    sections: ['hero', 'about', 'performances', 'videos', 'reviews', 'resume', 'showreel', 'contact']
  },
  'fine-arts': {
    name: 'Fine Arts',
    icon: 'fa-palette', 
    color: 'from-purple-500 to-pink-500',
    sections: ['hero', 'about', 'portfolio', 'exhibitions', 'collections', 'press', 'contact']
  },
  'lensography': {
    name: 'Lensography',
    icon: 'fa-camera',
    color: 'from-blue-500 to-cyan-500', 
    sections: ['hero', 'about', 'portfolio', 'services', 'clients', 'equipment', 'pricing', 'contact']
  },
  'culinary-arts': {
    name: 'Culinary Arts',
    icon: 'fa-utensils',
    color: 'from-orange-500 to-red-500',
    sections: ['hero', 'about', 'menu', 'experience', 'awards', 'press', 'contact']
  },
  'fashion-arts': {
    name: 'Fashion Arts',
    icon: 'fa-tshirt', 
    color: 'from-pink-500 to-rose-500',
    sections: ['hero', 'about', 'collections', 'lookbook', 'runway', 'press', 'stockists', 'contact']
  },
  'linguistics': {
    name: 'Linguistics',
    icon: 'fa-language',
    color: 'from-indigo-500 to-blue-500',
    sections: ['hero', 'about', 'publications', 'research', 'speaking', 'education', 'contact']
  },
  'athletics': {
    name: 'Athletics', 
    icon: 'fa-running',
    color: 'from-green-500 to-emerald-500',
    sections: ['hero', 'about', 'achievements', 'stats', 'training', 'sponsors', 'contact']
  },
  'health-fitness': {
    name: 'Health & Fitness',
    icon: 'fa-heartbeat',
    color: 'from-red-500 to-pink-500', 
    sections: ['hero', 'about', 'services', 'testimonials', 'certifications', 'programs', 'contact']
  },
  'education': {
    name: 'Education',
    icon: 'fa-graduation-cap',
    color: 'from-blue-500 to-indigo-500',
    sections: ['hero', 'about', 'curriculum', 'experience', 'publications', 'courses', 'contact']
  },
  'home-improvement': {
    name: 'Home Improvement', 
    icon: 'fa-hammer',
    color: 'from-yellow-500 to-orange-500',
    sections: ['hero', 'about', 'projects', 'services', 'testimonials', 'gallery', 'contact']
  },
  'care': {
    name: 'Care',
    icon: 'fa-hands-helping',
    color: 'from-teal-500 to-green-500',
    sections: ['hero', 'about', 'services', 'testimonials', 'qualifications', 'approach', 'contact']
  },
  'medicine': {
    name: 'Medicine/Doctors',
    icon: 'fa-stethoscope', 
    color: 'from-blue-500 to-teal-500',
    sections: ['hero', 'about', 'specialties', 'experience', 'education', 'publications', 'contact']
  },
  'gaming': {
    name: 'Gaming',
    icon: 'fa-gamepad',
    color: 'from-indigo-500 to-purple-500', 
    sections: ['hero', 'about', 'games', 'achievements', 'streaming', 'tournaments', 'sponsors', 'contact']
  },
  'planning-management': {
    name: 'Planning & Management',
    icon: 'fa-clipboard-list',
    color: 'from-gray-500 to-blue-500',
    sections: ['hero', 'about', 'services', 'portfolio', 'testimonials', 'methodology', 'contact']
  }
} as const;

export type ArtistType = keyof typeof ARTIST_TYPES;

export function getArtistTypeConfig(type: string) {
  return ARTIST_TYPES[type as ArtistType];
}

export function getArtistTypesList() {
  return Object.entries(ARTIST_TYPES).map(([key, config]) => ({
    id: key,
    ...config
  }));
}

export function isValidArtistType(type: string): type is ArtistType {
  return type in ARTIST_TYPES;
}
