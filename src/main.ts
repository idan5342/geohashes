import os from "os";
import path from "path";
import { Worker } from "worker_threads";
import { TLE } from "./types";
import { writeResultsToTxt } from "./writeToTXT";

const CPU_COUNT = os.cpus().length;
const WORKERS = Math.max(1, CPU_COUNT - 1);
const BATCH_SIZE = 2;

function chunk<T>(arr: T[], size: number): T[][] {
  const res = [];
  for (let i = 0; i < arr.length; i += size) {
    res.push(arr.slice(i, i + size));
  }
  return res;
}

async function run(satellites: TLE[]) {
  const batches = chunk(satellites, BATCH_SIZE);
  let nextBatch = 0;

  function spawnWorker(): Promise<void> {
    return new Promise((resolve) => {
      if (nextBatch >= batches.length) return resolve();

      const worker = new Worker(path.resolve(__dirname, "worker.js"));

      const batch = batches[nextBatch++];
      worker.postMessage({
        batch,
        start: Date.now(),
        end: Date.now() + 14 * 86400 * 1000,
      });

      worker.on("message", (results) => {
        // Save to DB here
        console.log("Got", results.length, "sats");
        writeResultsToTxt(results);
        worker.terminate();
        resolve();
      });
    });
  }

  const pool = Array.from({ length: WORKERS }, spawnWorker);
  await Promise.all(pool);
}
export const tles: TLE[] = [
  {
    satId: "SAUDISAT-1C (SO-50)",
    line1:
      "1 27607U 02058C   26016.07430981  .00000803  00000+0  11369-3 0  9997",
    line2:
      "2 27607  64.5509 239.4665 0073567 290.1930  69.1274 14.82548864241905",
  },
  {
    satId: "SAUDISAT-2",
    line1:
      "1 28371U 04025F   26016.22009911  .00000260  00000+0  69314-4 0  9995",
    line2:
      "2 28371  98.5444  12.3338 0025641  45.5227 314.8060 14.56556698143623",
  },
  {
    satId: "SAUDISAT-3",
    line1:
      "1 31118U 07012B   26016.26815944  .00000261  00000+0  50377-4 0  9992",
    line2:
      "2 31118  98.1274 326.7513 0014576 356.2617   3.8479 14.71292071  5401",
  },
  {
    satId: "PISAT",
    line1:
      "1 41784U 16059B   26016.29798461  .00000895  00000+0  16125-3 0  9995",
    line2:
      "2 41784  97.8164  23.3292 0028549 333.5172  26.4573 14.68603320497442",
  },
  {
    satId: "FLYING-LAPTOP",
    line1:
      "1 42831U 17042G   26016.28972913  .00000637  00000+0  55534-4 0  9999",
    line2:
      "2 42831  97.4215 178.3373 0013881 282.7109  77.2563 15.00117575463678",
  },
  {
    satId: "SALSAT",
    line1:
      "1 46495U 20068K   26016.20464155  .00006030  00000+0  23024-3 0  9998",
    line2:
      "2 46495  97.8804  10.3582 0012167 110.8328 249.4214 15.26987627292142",
  },
];

run(tles);
