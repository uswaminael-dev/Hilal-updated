import { Coordinates, Qibla } from "adhan";

/** Returns the Qibla bearing in degrees from true north (0-360), as seen from the given coordinates. */
export function getQiblaDirection(latitude: number, longitude: number): number {
  return Qibla(new Coordinates(latitude, longitude));
}
