import { Card } from "@/components/ui/card";
import { useState, useEffect, useRef } from "react";

interface StreetViewCardProps {
  apiKey: string;
  location: string;
  date?: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  onClick: () => void;
}

export default function StreetViewCard({
  apiKey,
  location,
  coordinates,
  onClick,
}: StreetViewCardProps) {
  const [isHovering, setIsHovering] = useState(false);
  const [heading, setHeading] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const imageUrl = `https://maps.googleapis.com/maps/api/streetview?size=600x450&location=${coordinates.lat},${coordinates.lng}&key=${apiKey}&fov=90&heading=${heading}`;

  useEffect(() => {
    if (isHovering) {
      // Update heading every 500ms for smooth but loadable rotation
      // 30 degrees per step = 12 steps for full rotation = 6 seconds total
      intervalRef.current = setInterval(() => {
        setHeading(prevHeading => (prevHeading + 30) % 360);
      }, 500);
    } else {
      // Stop animation when not hovering
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isHovering]);

  return (
    <Card
      className="overflow-hidden cursor-pointer hover-elevate active-elevate-2 transition-all"
      onClick={onClick}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      data-testid={`card-streetview-${coordinates.lat}-${coordinates.lng}`}
    >
      <div className="aspect-[4/3] relative bg-muted overflow-hidden">
        <img
          src={imageUrl}
          alt={`Street View of ${location}`}
          className="w-full h-full object-cover scale-110"
          data-testid={`img-streetview-${coordinates.lat}`}
          loading="eager"
        />
      </div>
    </Card>
  );
}
