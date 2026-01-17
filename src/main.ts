import os from "os";
import path from "path";
import { Worker } from "worker_threads";
import { TLE } from "./types";
import { writeResultsToTxt } from "./writeToTXT";
import { parseTlesFromFile } from "./parseTLEsFromFile";

const CPU_COUNT = os.cpus().length;
const WORKERS = Math.max(1, CPU_COUNT - 1);
const BATCH_SIZE = 30;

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


const tles = parseTlesFromFile("./TLEs.txt");
run(tles);
