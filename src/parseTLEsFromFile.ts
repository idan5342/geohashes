import fs from "fs";
import path from "path";
import { TLE } from "./types";

/**
 * Reads a TLE text file and converts it to a TLE array.
 * Assumes format:
 *   NAME
 *   1 xxxxx
 *   2 xxxxx
 */
export function parseTlesFromFile(filePath: string): TLE[] {
  const absolutePath = path.resolve(filePath);
  const raw = fs.readFileSync(absolutePath, "utf-8");

  // Normalize line endings and trim
  const lines = raw
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(l => l.length > 0);

  const tles: TLE[] = [];

  for (let i = 0; i < lines.length; i += 3) {
    const satId = lines[i];
    const line1 = lines[i + 1];
    const line2 = lines[i + 2];

    if (!satId || !line1 || !line2) {
      throw new Error(
        `Invalid TLE format near line ${i + 1}`
      );
    }

    if (!line1.startsWith("1 ") || !line2.startsWith("2 ")) {
      throw new Error(
        `Malformed TLE lines for satellite "${satId}"`
      );
    }

    tles.push({
      satId,
      line1,
      line2
    });
  }

  return tles;
}
