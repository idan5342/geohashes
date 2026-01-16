import { parentPort } from "worker_threads";
import { computePassages } from "./propagate";
import { TLE } from "./types";

if (!parentPort) {
  throw new Error("Not a worker");
}

parentPort.on("message", (msg) => {
  const { batch, start, end } = msg;

  const results = batch.map((tle: TLE) => ({
    satId: tle.satId,
    passages: computePassages(tle, new Date(start), new Date(end))
  }));
  
  parentPort!.postMessage(results);
});
