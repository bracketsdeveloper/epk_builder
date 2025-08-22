import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Share2, ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import type { EPK, EPKSection } from '@shared/schema';

interface PublishedEPKProps {
  epk: EPK;
}

export function PublishedEPK({ epk }: PublishedEPKProps) {
  const { toast } = useToast();

  // Apply custom theme variables
  useEffect(() => {
    const root = document.documentElement;
    
    // Apply EPK theme
    root.style.setProperty('--epk-primary', epk.theme.primaryColor);
    root.style.setProperty('--epk-border-radius', `${epk.theme.borderRadius}px`);
    
    // Apply font families
    if (epk.theme.headingFont) {
      root.style.setProperty('--epk-heading-font', getFontFamily(epk.theme.headingFont));
    }
    if (epk.theme.bodyFont) {
      root.style.setProperty('--epk-body-font', getFontFamily(epk.theme.bodyFont));
    }

    // SEO optimization
    if (epk.seoEnabled) {
      document.title = `${epk.artistName} - Electronic Press Kit`;
      
      // Update meta description
      const metaDescription = document.querySelector('meta[name="description"]');
      if (metaDescription) {
        metaDescription.setAttribute('content', 
          `Discover ${epk.artistName}'s work, biography, and latest updates. Professional electronic press kit featuring portfolio, achievements, and contact information.`
        );
      } else {
        const meta = document.createElement('meta');
        meta.name = 'description';
        meta.content = `Discover ${epk.artistName}'s work, biography, and latest updates. Professional electronic press kit featuring portfolio, achievements, and contact information.`;
        document.head.appendChild(meta);
      }

      // Open Graph tags
      updateOrCreateMeta('property', 'og:title', `${epk.artistName} - Electronic Press Kit`);
      updateOrCreateMeta('property', 'og:description', `Professional EPK for ${epk.artistName}`);
      updateOrCreateMeta('property', 'og:type', 'profile');
      updateOrCreateMeta('property', 'og:url', window.location.href);
      
      // Twitter Card
      updateOrCreateMeta('name', 'twitter:card', 'summary_large_image');
      updateOrCreateMeta('name', 'twitter:title', `${epk.artistName} - Electronic Press Kit`);
      updateOrCreateMeta('name', 'twitter:description', `Professional EPK for ${epk.artistName}`);
    }

    return () => {
      // Cleanup custom properties
      root.style.removeProperty('--epk-primary');
      root.style.removeProperty('--epk-border-radius');
      root.style.removeProperty('--epk-heading-font');
      root.style.removeProperty('--epk-body-font');
    };
  }, [epk]);

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${epk.artistName} - Electronic Press Kit`,
          text: `Check out ${epk.artistName}'s professional EPK`,
          url: window.location.href,
        });
      } catch (error) {
        if ((error as Error).name !== 'AbortError') {
          fallbackShare();
        }
      }
    } else {
      fallbackShare();
    }
  };

  const fallbackShare = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      toast({
        title: 'Link Copied',
        description: 'EPK link has been copied to clipboard',
      });
    }).catch(() => {
      toast({
        title: 'Share Link',
        description: window.location.href,
      });
    });
  };

  const getSpacingClass = () => {
    switch (epk.theme.spacing) {
      case 'compact': return 'space-y-4';
      case 'spacious': return 'space-y-12';
      default: return 'space-y-8';
    }
  };

  const sortedSections = epk.sections.sort((a, b) => a.order - b.order);

  return (
    <div 
      className={cn(
        'min-h-screen',
        `epk-theme-${epk.theme.name}`
      )}
      style={{
        fontFamily: 'var(--epk-body-font, inherit)',
      }}
    >
      {/* Floating Actions */}
      <div className="fixed top-6 right-6 z-50 flex space-x-2">
        <Button
          onClick={() => window.history.back()}
          variant="secondary"
          size="sm"
          className="bg-white/80 backdrop-blur-sm hover:bg-white/90"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <Button
          onClick={handleShare}
          variant="secondary"
          size="sm"
          className="bg-white/80 backdrop-blur-sm hover:bg-white/90"
        >
          <Share2 className="h-4 w-4 mr-2" />
          Share
        </Button>
      </div>

      {/* EPK Content */}
      <div className={cn('epk-content', getSpacingClass())}>
        {sortedSections.map((section) => (
          <EPKSectionRenderer key={section.id} section={section} epk={epk} />
        ))}
      </div>
    </div>
  );
}

interface EPKSectionRendererProps {
  section: EPKSection;
  epk: EPK;
}

function EPKSectionRenderer({ section, epk }: EPKSectionRendererProps) {
  const sectionStyle = {
    backgroundColor: section.data.backgroundColor || 'transparent',
    color: section.data.textColor || 'inherit',
    borderRadius: `var(--epk-border-radius, ${epk.theme.borderRadius}px)`,
  };

  switch (section.type) {
    case 'hero':
      return <HeroSectionPublished section={section} epk={epk} style={sectionStyle} />;
    case 'about':
      return <AboutSectionPublished section={section} epk={epk} style={sectionStyle} />;
    case 'portfolio':
      return <PortfolioSectionPublished section={section} epk={epk} style={sectionStyle} />;
    case 'discography':
      return <DiscographySectionPublished section={section} epk={epk} style={sectionStyle} />;
    case 'music-player':
      return <MusicPlayerSectionPublished section={section} epk={epk} style={sectionStyle} />;
    case 'videos':
      return <VideoSectionPublished section={section} epk={epk} style={sectionStyle} />;
    case 'contact':
      return <ContactSectionPublished section={section} epk={epk} style={sectionStyle} />;
    default:
      return <DefaultSectionPublished section={section} epk={epk} style={sectionStyle} />;
  }
}

function HeroSectionPublished({ section, epk, style }: { section: EPKSection; epk: EPK; style: React.CSSProperties }) {
  const backgroundImage = section.data.images?.[0];
  
  return (
    <div 
      className="relative h-screen flex items-center justify-center text-center overflow-hidden"
      style={{
        ...style,
        backgroundImage: backgroundImage ? `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url(${backgroundImage})` : 
          'linear-gradient(135deg, var(--epk-primary, #6366F1) 0%, rgba(139, 92, 246, 0.8) 100%)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="max-w-4xl mx-auto px-8">
        <h1 
          className="text-6xl md:text-7xl font-bold mb-6"
          style={{ 
            fontFamily: 'var(--epk-heading-font, inherit)',
            color: section.data.textColor || 'white'
          }}
        >
          {section.data.title || epk.artistName}
        </h1>
        {section.data.content && (
          <p 
            className="text-2xl md:text-3xl mb-8 opacity-90"
            style={{ color: section.data.textColor || 'white' }}
          >
            {section.data.content}
          </p>
        )}
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Button 
            size="lg" 
            className="bg-white text-black hover:bg-gray-100 px-8 py-4 text-lg"
          >
            Explore Work
          </Button>
          <Button 
            size="lg" 
            variant="outline" 
            className="border-white text-white hover:bg-white hover:text-black px-8 py-4 text-lg"
          >
            Get in Touch
          </Button>
        </div>
      </div>
    </div>
  );
}

function AboutSectionPublished({ section, epk, style }: { section: EPKSection; epk: EPK; style: React.CSSProperties }) {
  return (
    <div className="max-w-6xl mx-auto px-8 py-16" style={style}>
      <div className="grid md:grid-cols-2 gap-12 items-center">
        <div className="order-2 md:order-1">
          {section.data.images?.[0] ? (
            <img
              src={section.data.images[0]}
              alt={section.data.title || 'About'}
              className="w-full h-auto rounded-lg shadow-2xl"
              style={{ borderRadius: `var(--epk-border-radius, ${epk.theme.borderRadius}px)` }}
            />
          ) : (
            <div 
              className="w-full aspect-square bg-gray-200 rounded-lg flex items-center justify-center"
              style={{ borderRadius: `var(--epk-border-radius, ${epk.theme.borderRadius}px)` }}
            >
              <i className="fas fa-user text-6xl text-gray-400"></i>
            </div>
          )}
        </div>
        <div className="order-1 md:order-2">
          <h2 
            className="text-4xl md:text-5xl font-bold mb-6"
            style={{ fontFamily: 'var(--epk-heading-font, inherit)' }}
          >
            {section.data.title || 'About'}
          </h2>
          <div className="prose prose-lg max-w-none">
            <p className="text-lg leading-relaxed">
              {section.data.content || 'Artist biography and information.'}
            </p>
          </div>
          <div className="flex space-x-6 mt-8">
            {['spotify', 'apple', 'youtube', 'instagram'].map((platform) => (
              <a
                key={platform}
                href="#"
                className="text-3xl opacity-70 hover:opacity-100 transition-opacity"
                style={{ color: 'var(--epk-primary, currentColor)' }}
              >
                <i className={`fab fa-${platform}`}></i>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function PortfolioSectionPublished({ section, epk, style }: { section: EPKSection; epk: EPK; style: React.CSSProperties }) {
  return (
    <div className="max-w-6xl mx-auto px-8 py-16" style={style}>
      <div className="text-center mb-12">
        <h2 
          className="text-4xl md:text-5xl font-bold mb-4"
          style={{ fontFamily: 'var(--epk-heading-font, inherit)' }}
        >
          {section.data.title || 'Portfolio'}
        </h2>
        {section.data.content && (
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            {section.data.content}
          </p>
        )}
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {section.data.images?.length ? (
          section.data.images.map((image, index) => (
            <div 
              key={index} 
              className="aspect-square overflow-hidden shadow-lg group cursor-pointer"
              style={{ borderRadius: `var(--epk-border-radius, ${epk.theme.borderRadius}px)` }}
            >
              <img
                src={image}
                alt={`Portfolio item ${index + 1}`}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
            </div>
          ))
        ) : (
          Array.from({ length: 6 }).map((_, index) => (
            <div 
              key={index}
              className="aspect-square bg-gray-200 flex items-center justify-center"
              style={{ borderRadius: `var(--epk-border-radius, ${epk.theme.borderRadius}px)` }}
            >
              <i className="fas fa-image text-4xl text-gray-400"></i>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function ContactSectionPublished({ section, epk, style }: { section: EPKSection; epk: EPK; style: React.CSSProperties }) {
  return (
    <div className="max-w-4xl mx-auto px-8 py-16 text-center" style={style}>
      <h2 
        className="text-4xl md:text-5xl font-bold mb-6"
        style={{ fontFamily: 'var(--epk-heading-font, inherit)' }}
      >
        {section.data.title || 'Get in Touch'}
      </h2>
      {section.data.content && (
        <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto">
          {section.data.content}
        </p>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Card className="p-8 text-center shadow-lg">
          <CardContent className="p-0">
            <i className="fas fa-envelope text-4xl mb-4" style={{ color: 'var(--epk-primary, currentColor)' }}></i>
            <h3 className="text-xl font-semibold mb-2">Email</h3>
            <p className="text-gray-600">hello@example.com</p>
          </CardContent>
        </Card>
        
        <Card className="p-8 text-center shadow-lg">
          <CardContent className="p-0">
            <i className="fas fa-phone text-4xl mb-4" style={{ color: 'var(--epk-primary, currentColor)' }}></i>
            <h3 className="text-xl font-semibold mb-2">Phone</h3>
            <p className="text-gray-600">+1 (555) 123-4567</p>
          </CardContent>
        </Card>
        
        <Card className="p-8 text-center shadow-lg">
          <CardContent className="p-0">
            <i className="fas fa-map-marker-alt text-4xl mb-4" style={{ color: 'var(--epk-primary, currentColor)' }}></i>
            <h3 className="text-xl font-semibold mb-2">Location</h3>
            <p className="text-gray-600">Your City, Country</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function DefaultSectionPublished({ section, epk, style }: { section: EPKSection; epk: EPK; style: React.CSSProperties }) {
  return (
    <div className="max-w-4xl mx-auto px-8 py-16" style={style}>
      <h2 
        className="text-4xl md:text-5xl font-bold mb-8"
        style={{ fontFamily: 'var(--epk-heading-font, inherit)' }}
      >
        {section.data.title || section.type.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
      </h2>
      {section.data.content && (
        <div className="prose prose-lg max-w-none">
          <p className="text-lg leading-relaxed">{section.data.content}</p>
        </div>
      )}
    </div>
  );
}

function getFontFamily(fontName: string): string {
  const fontMap: Record<string, string> = {
    playfair: '"Playfair Display", serif',
    inter: '"Inter", sans-serif',
    roboto: '"Roboto", sans-serif',
    poppins: '"Poppins", sans-serif',
    montserrat: '"Montserrat", sans-serif',
    opensans: '"Open Sans", sans-serif',
    lato: '"Lato", sans-serif',
    nunito: '"Nunito", sans-serif',
  };
  
  return fontMap[fontName] || 'inherit';
}

function DiscographySectionPublished({ section, epk, style }: { section: EPKSection; epk: EPK; style: React.CSSProperties }) {
  return (
    <div className="max-w-6xl mx-auto px-8 py-16" style={style}>
      <div className="text-center mb-12">
        <h2 
          className="text-4xl md:text-5xl font-bold mb-4"
          style={{ fontFamily: 'var(--epk-heading-font, inherit)' }}
        >
          {section.data.title || 'Discography'}
        </h2>
        {section.data.content && (
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            {section.data.content}
          </p>
        )}
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index} className="overflow-hidden shadow-lg">
            <CardContent className="p-0">
              <div className="flex">
                <div className="w-32 h-32 bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                  <i className="fas fa-compact-disc text-white text-3xl"></i>
                </div>
                <div className="p-6 flex-1">
                  <h3 className="text-xl font-bold mb-2">Album Title {index + 1}</h3>
                  <p className="text-gray-600 mb-4">Release Year</p>
                  <div className="flex space-x-3">
                    <Button size="sm" variant="outline">
                      <i className="fas fa-play mr-2"></i>Play
                    </Button>
                    <Button size="sm" variant="outline">
                      <i className="fas fa-external-link-alt mr-2"></i>Stream
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function MusicPlayerSectionPublished({ section, epk, style }: { section: EPKSection; epk: EPK; style: React.CSSProperties }) {
  return (
    <div className="max-w-4xl mx-auto px-8 py-16" style={style}>
      <div className="text-center mb-12">
        <h2 
          className="text-4xl md:text-5xl font-bold mb-4"
          style={{ fontFamily: 'var(--epk-heading-font, inherit)' }}
        >
          {section.data.title || 'Music'}
        </h2>
      </div>
      
      {/* Featured Track */}
      <Card className="mb-8 overflow-hidden shadow-xl">
        <CardContent className="p-8">
          <div className="flex items-center space-x-6">
            <div className="w-24 h-24 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center">
              <i className="fas fa-music text-white text-2xl"></i>
            </div>
            <div className="flex-1">
              <h3 className="text-2xl font-bold mb-2">Featured Track</h3>
              <p className="text-gray-600 mb-4">{epk.artistName}</p>
              <div className="flex items-center space-x-4">
                <Button size="lg" className="rounded-full">
                  <i className="fas fa-play mr-2"></i>Play Now
                </Button>
                <div className="flex space-x-2">
                  <a href="#" className="text-2xl text-gray-400 hover:text-primary transition-colors">
                    <i className="fab fa-spotify"></i>
                  </a>
                  <a href="#" className="text-2xl text-gray-400 hover:text-primary transition-colors">
                    <i className="fab fa-apple"></i>
                  </a>
                  <a href="#" className="text-2xl text-gray-400 hover:text-primary transition-colors">
                    <i className="fab fa-youtube"></i>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Track List */}
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center space-x-4">
                <Button variant="ghost" size="sm" className="rounded-full">
                  <i className="fas fa-play"></i>
                </Button>
                <div className="flex-1">
                  <h4 className="font-semibold">Track {index + 1}</h4>
                  <p className="text-sm text-gray-600">Latest Album</p>
                </div>
                <span className="text-sm text-gray-500">3:45</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function VideoSectionPublished({ section, epk, style }: { section: EPKSection; epk: EPK; style: React.CSSProperties }) {
  return (
    <div className="max-w-6xl mx-auto px-8 py-16" style={style}>
      <div className="text-center mb-12">
        <h2 
          className="text-4xl md:text-5xl font-bold mb-4"
          style={{ fontFamily: 'var(--epk-heading-font, inherit)' }}
        >
          {section.data.title || 'Videos'}
        </h2>
        {section.data.content && (
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            {section.data.content}
          </p>
        )}
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {Array.from({ length: 6 }).map((_, index) => (
          <Card key={index} className="overflow-hidden shadow-lg group cursor-pointer">
            <CardContent className="p-0">
              <div className="relative aspect-video bg-gradient-to-br from-primary to-secondary">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center group-hover:bg-opacity-30 transition-all">
                    <i className="fas fa-play text-white text-xl"></i>
                  </div>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-lg mb-2">Video Title {index + 1}</h3>
                <p className="text-gray-600 text-sm">Video description goes here</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function updateOrCreateMeta(attribute: string, name: string, content: string) {
  let meta = document.querySelector(`meta[${attribute}="${name}"]`);
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute(attribute, name);
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', content);
}
