import * as satellite from "satellite.js";
import { encode } from "ngeohash";
import { Passage, TLE } from "./types";

const EARTH_RADIUS_KM = 6371;

export function computePassages(
  tle: TLE,
  startTime: Date,
  endTime: Date,
  stepSeconds = 10,
  geohashPrecision = 1
): Passage[] {
  const satrec = satellite.twoline2satrec(tle.line1, tle.line2);

  let currentGeohash: string | null = null;
  let entryTime = 0;

  const passages: Passage[] = [];

  for (
    let t = startTime.getTime();
    t <= endTime.getTime();
    t += stepSeconds * 1000
  ) {
    const date = new Date(t);

    const posVel = satellite.propagate(satrec, date);
    if (!posVel?.position) continue;

    const gmst = satellite.gstime(date);
    const ecef = satellite.eciToEcf(posVel.position, gmst);
    const geo = satellite.eciToGeodetic(posVel.position, gmst);

    const lat = satellite.degreesLat(geo.latitude);
    const lon = satellite.degreesLong(geo.longitude);

    const gh = encode(lat, lon, geohashPrecision);

    if (gh !== currentGeohash) {
      if (currentGeohash !== null) {
        passages.push({
          geohash: currentGeohash,
          start: entryTime,
          end: t,
        });
      }
      currentGeohash = gh;
      entryTime = t;
    }
  }

  if (currentGeohash !== null) {
    passages.push({
      geohash: currentGeohash,
      start: entryTime,
      end: endTime.getTime(),
    });
  }

  return passages;
}
