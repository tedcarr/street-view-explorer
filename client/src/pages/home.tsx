import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Loader2, RefreshCw } from "lucide-react";
import StreetViewCard from "@/components/StreetViewCard";
import StreetViewSkeleton from "@/components/StreetViewSkeleton";
import { ThemeToggle } from "@/components/theme-toggle";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

// Extend the window object to include google
declare global {
  interface Window {
    google: any;
  }
}

interface StreetViewLocation {
  name: string;
  lat: number;
  lng: number;
  type: string;
  date?: string;
}

export default function Home() {
  const [searchInput, setSearchInput] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [locations, setLocations] = useState<StreetViewLocation[]>([]);
  const [apiKey, setApiKey] = useState("");
  const [suggestion, setSuggestion] = useState<string>("");
  const [searchId, setSearchId] = useState(0); // Unique ID to force re-render on new searches
  const [displayedLocation, setDisplayedLocation] = useState<string>(""); // The actual location being shown
  const { toast } = useToast();

  // Load global showcase on mount
  useEffect(() => {
    const loadGlobalShowcase = async () => {
      try {
        const response = await apiRequest("GET", "/api/global-showcase");
        const data = await response.json();
        setLocations(data.locations);
        setApiKey(data.apiKey);
      } catch (error) {
        console.error("Error loading global showcase:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadGlobalShowcase();
  }, []);


  const handleGenerate = async () => {
    if (!searchInput.trim()) {
      toast({
        title: "Please enter a location",
        description: "Enter any city worldwide to generate Street Views.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    setSearchId(prev => prev + 1); // Increment search ID to force complete re-render
    setLocations([]);
    setSuggestion(""); // Clear any previous suggestion
    setDisplayedLocation(""); // Clear displayed location

    try {
      const response = await apiRequest(
        "POST",
        "/api/generate-locations",
        { location: searchInput }
      );

      const data = await response.json();

      // Check if response contains a suggestion (typo detected)
      if (data.suggestion) {
        setSuggestion(data.suggestion);
        setIsLoading(false);
        return;
      }

      setLocations(data.locations);
      setApiKey(data.apiKey);
      setDisplayedLocation(data.regionName || ""); // Set the actual location name
    } catch (error: any) {
      // Parse the error message to show a friendlier message
      let errorTitle = "Location not found";
      let errorDescription = "Try searching for cities like Tokyo, Paris, New York, or London";

      if (error.message) {
        if (error.message.includes("No Street View locations found") || error.message.includes("Could not find any Street View")) {
          errorTitle = "Limited Street View coverage";
          errorDescription = `Street View coverage is limited in "${searchInput}". Try a nearby major city instead.`;
        } else if (error.message.includes("Location not found")) {
          errorTitle = "Location not found";
          errorDescription = `Could not find "${searchInput}". Check the spelling or try a different location.`;
        } else {
          errorTitle = error.message;
        }
      }

      toast({
        title: errorTitle,
        description: errorDescription,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAcceptSuggestion = () => {
    setSearchInput(suggestion);
    setSuggestion("");
    setDisplayedLocation(""); // Clear displayed location
    // Automatically trigger search with the corrected term
    setTimeout(() => {
      const correctedInput = suggestion;
      setSearchInput(correctedInput);

      // Trigger generation with corrected input
      setIsLoading(true);
      setSearchId(prev => prev + 1); // Increment search ID to force complete re-render
      setLocations([]);

      apiRequest("POST", "/api/generate-locations", { location: correctedInput })
        .then((response) => response.json())
        .then((data) => {
          if (!data.suggestion) {
            setLocations(data.locations);
            setApiKey(data.apiKey);
            setDisplayedLocation(data.regionName || ""); // Set the actual location name
          }
        })
        .catch((error) => {
          toast({
            title: error.message || "Error generating locations",
            description: "Try searching for cities like Tokyo, Paris, New York, or London",
            variant: "destructive",
          });
        })
        .finally(() => {
          setIsLoading(false);
        });
    }, 0);
  };

  const handleCardClick = (location: StreetViewLocation) => {
    const streetViewUrl = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${location.lat},${location.lng}`;
    window.open(streetViewUrl, "_blank");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleGenerate();
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Top Navigation Bar */}
      <header>
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-semibold" data-testid="text-site-title">
            🌎 Street View Explorer
          </h1>
          <ThemeToggle />
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header Section */}
        <div className="text-center mb-8">
          <h2 className="text-4xl font-semibold mb-3" data-testid="text-page-title">
            Where would you like to explore?
          </h2>
        </div>

        {/* Search Section */}
        <div className="max-w-2xl mx-auto mb-12">
          <div className="flex gap-3 items-center">
            <div className="flex-1">
              <Input
                type="text"
                placeholder="Enter any city worldwide (e.g., Tokyo, Paris, New York)"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyPress={handleKeyPress}
                className="h-12 px-4 text-base"
                disabled={isLoading}
                data-testid="input-search-location"
              />
            </div>
            <Button
              onClick={handleGenerate}
              disabled={isLoading}
              className="h-12 px-8 font-semibold"
              data-testid="button-generate"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                "Search"
              )}
            </Button>
            {locations.length > 0 && !isLoading && (
              <Button
                onClick={handleGenerate}
                variant="outline"
                className="h-12 px-4"
                data-testid="button-refresh"
              >
                <RefreshCw className="w-4 h-4" />
              </Button>
            )}
          </div>

          {/* Suggestion Message */}
          {suggestion && (
            <div className="mt-3 text-sm text-muted-foreground" data-testid="text-suggestion">
              Did you mean{" "}
              <button
                onClick={handleAcceptSuggestion}
                className="text-primary font-medium hover:underline"
                data-testid="button-accept-suggestion"
              >
                {suggestion}
              </button>
              ?
            </div>
          )}

          {/* Showing Results For Message - right below search */}
          {displayedLocation && !isLoading && locations.length > 0 && (
            <p className="mt-2 text-xs text-muted-foreground" data-testid="text-showing-results">
              Showing results for <span className="font-medium">{displayedLocation}</span>
            </p>
          )}
        </div>

        {/* Results Grid - key on container forces complete remount on new search */}
        {(isLoading || locations.length > 0) && (
          <div key={`grid-${searchId}`} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            {isLoading
              ? Array.from({ length: 20 }).map((_, i) => (
                  <StreetViewSkeleton key={`skeleton-${searchId}-${i}`} />
                ))
              : locations.map((location, i) => (
                  <StreetViewCard
                    key={`card-${searchId}-${i}-${location.lat}-${location.lng}`}
                    apiKey={apiKey}
                    location={location.name}
                    date={location.date}
                    coordinates={{ lat: location.lat, lng: location.lng }}
                    onClick={() => handleCardClick(location)}
                  />
                ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && locations.length === 0 && (
          <div className="text-center py-16">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
              <Search className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium mb-2">No results yet</h3>
            <p className="text-sm text-muted-foreground max-w-sm mx-auto">
              Enter any city worldwide above and click "Search" to start exploring random Street View locations.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
