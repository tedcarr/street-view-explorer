import { z } from "zod";

export const generateLocationsSchema = z.object({
  location: z.string().min(1, "Location is required"),
});

export type GenerateLocationsRequest = z.infer<typeof generateLocationsSchema>;

export interface StreetViewLocation {
  name: string;
  lat: number;
  lng: number;
  type: string;
  date?: string;
}
