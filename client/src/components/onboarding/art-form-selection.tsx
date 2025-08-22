import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Search } from "lucide-react";

interface ArtForm {
  name: string;
  description: string;
}

interface ArtFormSelectionProps {
  selectedType?: string;
  onTypeSelect: (type: string) => void;
  onNext: () => void;
}

export function ArtFormSelection({ selectedType, onTypeSelect, onNext }: ArtFormSelectionProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [artForms, setArtForms] = useState<ArtForm[]>([]);
  const [filteredForms, setFilteredForms] = useState<ArtForm[]>([]);

  useEffect(() => {
    // Load artist data
    fetch("/api/artist-forms")
      .then(res => res.json())
      .then(data => {
        setArtForms(data);
        setFilteredForms(data);
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (!searchTerm) {
      setFilteredForms(artForms);
    } else {
      const filtered = artForms.filter(form =>
        form.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        form.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredForms(filtered);
    }
  }, [searchTerm, artForms]);

  const handleFormSelect = (formName: string) => {
    onTypeSelect(formName);
  };

  const handleNext = () => {
    if (selectedType) {
      onNext();
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-semibold mb-2">
          What is the Art Form for which this specific profile is being created?
        </h2>
        <p className="text-gray-600 mb-6">
          Choose your primary art form or search to find the best match
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="search">Search Art Forms</Label>
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <Input
            id="search"
            type="text"
            placeholder="Type to search art forms..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-96 overflow-y-auto">
        {filteredForms.map((form) => (
          <Card
            key={form.name}
            className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
              selectedType === form.name
                ? "ring-2 ring-blue-500 border-blue-500 bg-blue-50"
                : "hover:border-gray-300"
            }`}
            onClick={() => handleFormSelect(form.name)}
          >
            <CardContent className="p-4">
              <h3 className="font-medium text-sm mb-2">{form.name}</h3>
              <p className="text-xs text-gray-600 line-clamp-3">{form.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredForms.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No art forms found matching "{searchTerm}"
        </div>
      )}

      <div className="flex justify-end pt-4">
        <Button 
          onClick={handleNext} 
          disabled={!selectedType}
          className="px-8"
        >
          Next
        </Button>
      </div>
    </div>
  );
}