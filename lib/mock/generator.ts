import { v4 as uuidv4 } from "uuid";
import { LEVERAGE_TIERS, MOCK_CONFIG, SYMBOL_CONFIG } from "../constants";
import type { OrderType, Trade, TradeSide, TradeStatus } from "../types";
import type { Symbol } from "../constants";

function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function weightedRandom<T>(
  items: { value: T; weight: number }[],
  rand: () => number
): T {
  const totalWeight = items.reduce((sum, i) => sum + i.weight, 0);
  let r = rand() * totalWeight;
  for (const item of items) {
    r -= item.weight;
    if (r <= 0) return item.value;
  }
  return items[items.length - 1].value;
}

function logNormal(
  mean: number,
  sigma: number,
  rand: () => number
): number {
  const u1 = rand();
  const u2 = rand();
  const z = Math.sqrt(-2 * Math.log(Math.max(u1, 1e-10))) * Math.cos(2 * Math.PI * u2);
  return Math.exp(mean + sigma * z);
}

function normalRandom(mean: number, stddev: number, rand: () => number): number {
  const u1 = rand();
  const u2 = rand();
  const z = Math.sqrt(-2 * Math.log(Math.max(u1, 1e-10))) * Math.cos(2 * Math.PI * u2);
  return mean + stddev * z;
}

export function generateMockTrades(
  count: number = MOCK_CONFIG.totalTrades
): Trade[] {
  const seed = Date.now();
  const rand = mulberry32(seed);
  const trades: Trade[] = [];

  const now = Date.now();
  const timeSpanMs = MOCK_CONFIG.timeSpanDays * 24 * 60 * 60 * 1000;
  const startTime = now - timeSpanMs;

  const timestamps = generateTimestamps(count, startTime, now, rand);
  const pricePaths = simulatePricePaths(timestamps, rand);

  let streakIsWin = rand() > 0.5;
  let streakRemaining = geometricRandom(rand);

  for (let i = 0; i < count; i++) {
    const timestamp = timestamps[i];

    const symbol = weightedRandom(
      Object.entries(MOCK_CONFIG.symbolWeights).map(([s, w]) => ({
        value: s as Symbol,
        weight: w,
      })),
      rand
    );

    const side: TradeSide = rand() < 0.52 ? "long" : "short";
    const orderType: OrderType = rand() < 0.7 ? "market" : "limit";

    const leverage = weightedRandom(
      LEVERAGE_TIERS.map((t) => ({ value: t.value, weight: t.weight })),
      rand
    );

    const sizeUsd = Math.max(
      200,
      Math.min(50000, logNormal(7.5, 0.8, rand))
    );

    const entryPrice = pricePaths[symbol][i];

    if (streakRemaining <= 0) {
      streakIsWin = !streakIsWin;
      streakRemaining = geometricRandom(rand);
    }
    streakRemaining--;

    const isLiquidated = rand() < MOCK_CONFIG.liquidationRate;

    let isWin: boolean;
    if (isLiquidated) {
      isWin = false;
    } else {
      isWin = streakIsWin;
      if (rand() < 0.15) isWin = !isWin;
    }

    let roi: number;
    if (isLiquidated) {
      roi = -(80 + rand() * 20);
    } else if (isWin) {
      roi = logNormal(0.5, 0.7, rand) * 0.8;
      roi = Math.min(roi, 15);
    } else {
      roi = -logNormal(0.3, 0.8, rand) * 1.2;
      roi = Math.max(roi, -20);
    }

    const pnl = parseFloat(((roi / 100) * sizeUsd * leverage).toFixed(2));

    const priceMovePct = roi / 100;
    const exitPrice =
      side === "long"
        ? entryPrice * (1 + priceMovePct)
        : entryPrice * (1 - priceMovePct);

    const durationMultiplier = orderType === "limit" ? 1.5 : 1.0;
    const durationSeconds = Math.max(
      30,
      Math.min(
        172800,
        logNormal(7.5, 1.2, rand) * durationMultiplier
      )
    );

    const fee = parseFloat((sizeUsd * MOCK_CONFIG.feeRate).toFixed(2));

    const status: TradeStatus = isLiquidated ? "liquidated" : "closed";

    trades.push({
      id: uuidv4(),
      timestamp,
      symbol,
      side,
      sizeUsd: parseFloat(sizeUsd.toFixed(2)),
      leverage,
      entryPrice: parseFloat(entryPrice.toFixed(4)),
      exitPrice: parseFloat(exitPrice.toFixed(4)),
      pnl,
      fee,
      roi: parseFloat(roi.toFixed(2)),
      durationSeconds: Math.round(durationSeconds),
      status,
      orderType,
    });
  }

  return trades.sort((a, b) => a.timestamp - b.timestamp);
}

function generateTimestamps(
  count: number,
  startTime: number,
  endTime: number,
  rand: () => number
): number[] {
  const timestamps: number[] = [];
  const span = endTime - startTime;

  const numClusters = 15 + Math.floor(rand() * 10);
  const clusters: { center: number; spread: number; weight: number }[] = [];

  for (let i = 0; i < numClusters; i++) {
    clusters.push({
      center: startTime + rand() * span,
      spread: (1 + rand() * 5) * 24 * 60 * 60 * 1000,
      weight: 0.5 + rand() * 1.5,
    });
  }

  for (let i = 0; i < count; i++) {
    const cluster = weightedRandom(
      clusters.map((c) => ({ value: c, weight: c.weight })),
      rand
    );

    let ts = normalRandom(cluster.center, cluster.spread, rand);
    ts = Math.max(startTime, Math.min(endTime, ts));
    timestamps.push(Math.round(ts));
  }

  return timestamps.sort((a, b) => a - b);
}

function simulatePricePaths(
  timestamps: number[],
  rand: () => number
): Record<Symbol, number[]> {
  const paths: Record<string, number[]> = {};

  for (const [symbol, config] of Object.entries(SYMBOL_CONFIG)) {
    const [low, high] = config.priceRange;
    const mid = (low + high) / 2;
    const volatility = (high - low) / mid;

    let currentPrice = mid + (rand() - 0.5) * (high - low) * 0.5;
    const prices: number[] = [];

    for (let i = 0; i < timestamps.length; i++) {
      const reversion = (mid - currentPrice) / mid * 0.02;
      const shock = (rand() - 0.5) * volatility * 0.03;

      currentPrice = currentPrice * (1 + reversion + shock);
      currentPrice = Math.max(low * 0.9, Math.min(high * 1.1, currentPrice));

      prices.push(currentPrice);
    }

    paths[symbol] = prices;
  }

  return paths as Record<Symbol, number[]>;
}

// Geometric distribution: P(X=k) = (1-p)^k * p, producing streak lengths of typically 1-7 trades
function geometricRandom(rand: () => number): number {
  return Math.floor(Math.log(1 - rand()) / Math.log(0.7)) + 1;
}
