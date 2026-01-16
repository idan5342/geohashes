import fs from "fs";
import path from "path";

export function writeResultsToTxt(results: any[]) {
  const lines: string[] = [];

  for (const sat of results) {
    lines.push(`SATELLITE: ${sat.satId}`);

    for (const p of sat.passages) {
      lines.push(
        `  ${p.geohash} | ${new Date(p.start).toISOString()} -> ${new Date(p.end).toISOString()}`
      );
    }

    lines.push(""); // blank line
  }

  fs.appendFileSync(
    path.resolve("output.txt"),
    lines.join("\n") + "\n"
  );
}