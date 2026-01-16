type TLE = {
  satId: string;
  line1: string;
  line2: string;
};

type Passage = {
  geohash: string;
  start: number; // unix ms
  end: number; // unix ms
};
export { TLE, Passage };