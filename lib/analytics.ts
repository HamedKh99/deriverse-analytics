import type {
  AnalyticsSummary,
  CumulativeFeePoint,
  DailyPnl,
  EquityPoint,
  FeeBreakdown,
  HourlyPerformance,
  OrderTypePerformance,
  SessionPerformance,
  Trade,
  TradingSession,
} from "./types";

export function computeAnalytics(trades: Trade[]): AnalyticsSummary {
  if (trades.length === 0) {
    return {
      totalPnl: 0,
      winRate: 0,
      profitFactor: 0,
      totalFees: 0,
      totalTrades: 0,
      avgDuration: 0,
      maxDrawdown: 0,
      bestTrade: 0,
      worstTrade: 0,
      avgPnl: 0,
      totalVolume: 0,
      avgPositionSize: 0,
      winCount: 0,
      lossCount: 0,
      avgWin: 0,
      avgLoss: 0,
      longCount: 0,
      shortCount: 0,
      longPnl: 0,
      shortPnl: 0,
      longWinRate: 0,
      shortWinRate: 0,
    };
  }

  const wins = trades.filter((t) => t.pnl > 0);
  const losses = trades.filter((t) => t.pnl <= 0);

  const grossProfit = wins.reduce((sum, t) => sum + t.pnl, 0);
  const grossLoss = Math.abs(losses.reduce((sum, t) => sum + t.pnl, 0));

  const totalPnl = trades.reduce((sum, t) => sum + t.pnl, 0);
  const totalFees = trades.reduce((sum, t) => sum + t.fee, 0);
  const totalVolume = trades.reduce((sum, t) => sum + t.sizeUsd, 0);
  const totalDuration = trades.reduce((sum, t) => sum + t.durationSeconds, 0);

  // Max drawdown from cumulative PnL curve
  const sorted = [...trades].sort((a, b) => a.timestamp - b.timestamp);
  let peak = 0;
  let cumPnl = 0;
  let maxDrawdown = 0;
  for (const trade of sorted) {
    cumPnl += trade.pnl;
    if (cumPnl > peak) peak = cumPnl;
    const dd = peak - cumPnl;
    if (dd > maxDrawdown) maxDrawdown = dd;
  }

  const pnls = trades.map((t) => t.pnl);

  // Directional breakdown
  const longs = trades.filter((t) => t.side === "long");
  const shorts = trades.filter((t) => t.side === "short");
  const longWins = longs.filter((t) => t.pnl > 0);
  const shortWins = shorts.filter((t) => t.pnl > 0);

  return {
    totalPnl,
    winRate: (wins.length / trades.length) * 100,
    profitFactor: grossLoss === 0 ? Infinity : grossProfit / grossLoss,
    totalFees,
    totalTrades: trades.length,
    avgDuration: totalDuration / trades.length,
    maxDrawdown,
    bestTrade: Math.max(...pnls),
    worstTrade: Math.min(...pnls),
    avgPnl: totalPnl / trades.length,
    totalVolume,
    avgPositionSize: totalVolume / trades.length,
    winCount: wins.length,
    lossCount: losses.length,
    avgWin: wins.length > 0 ? grossProfit / wins.length : 0,
    avgLoss: losses.length > 0 ? -(grossLoss / losses.length) : 0,
    longCount: longs.length,
    shortCount: shorts.length,
    longPnl: longs.reduce((s, t) => s + t.pnl, 0),
    shortPnl: shorts.reduce((s, t) => s + t.pnl, 0),
    longWinRate: longs.length > 0 ? (longWins.length / longs.length) * 100 : 0,
    shortWinRate:
      shorts.length > 0 ? (shortWins.length / shorts.length) * 100 : 0,
  };
}

export function buildEquityCurve(trades: Trade[]): EquityPoint[] {
  const sorted = [...trades].sort((a, b) => a.timestamp - b.timestamp);
  let cumPnl = 0;
  let peak = 0;

  return sorted.map((trade) => {
    cumPnl += trade.pnl;
    if (cumPnl > peak) peak = cumPnl;
    return {
      timestamp: trade.timestamp,
      cumulativePnl: parseFloat(cumPnl.toFixed(2)),
      drawdown: parseFloat((peak - cumPnl).toFixed(2)),
    };
  });
}

export function buildDailyPnl(trades: Trade[]): DailyPnl[] {
  const map = new Map<
    string,
    { pnl: number; trades: number; volume: number }
  >();

  for (const trade of trades) {
    const date = new Date(trade.timestamp).toISOString().split("T")[0];
    const existing = map.get(date) ?? { pnl: 0, trades: 0, volume: 0 };
    map.set(date, {
      pnl: existing.pnl + trade.pnl,
      trades: existing.trades + 1,
      volume: existing.volume + trade.sizeUsd,
    });
  }

  return Array.from(map.entries())
    .map(([date, data]) => ({
      date,
      pnl: parseFloat(data.pnl.toFixed(2)),
      trades: data.trades,
      volume: parseFloat(data.volume.toFixed(2)),
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function buildHourlyPerformance(trades: Trade[]): HourlyPerformance[] {
  const buckets: Map<number, { pnl: number; trades: number; wins: number }> =
    new Map();

  for (let h = 0; h < 24; h++) {
    buckets.set(h, { pnl: 0, trades: 0, wins: 0 });
  }

  for (const trade of trades) {
    const hour = new Date(trade.timestamp).getUTCHours();
    const bucket = buckets.get(hour)!;
    bucket.pnl += trade.pnl;
    bucket.trades += 1;
    if (trade.pnl > 0) bucket.wins += 1;
  }

  return Array.from(buckets.entries()).map(([hour, data]) => ({
    hour,
    pnl: parseFloat(data.pnl.toFixed(2)),
    trades: data.trades,
    winRate: data.trades > 0 ? (data.wins / data.trades) * 100 : 0,
  }));
}

const SESSION_DEFINITIONS: {
  session: TradingSession;
  label: string;
  hours: [number, number];
}[] = [
  { session: "asian", label: "Asian (00-08 UTC)", hours: [0, 8] },
  { session: "european", label: "European (08-16 UTC)", hours: [8, 16] },
  { session: "us", label: "US (16-24 UTC)", hours: [16, 24] },
];

export function buildSessionPerformance(
  trades: Trade[]
): SessionPerformance[] {
  return SESSION_DEFINITIONS.map(({ session, label, hours }) => {
    const sessionTrades = trades.filter((t) => {
      const h = new Date(t.timestamp).getUTCHours();
      return h >= hours[0] && h < hours[1];
    });

    const wins = sessionTrades.filter((t) => t.pnl > 0).length;
    const totalPnl = sessionTrades.reduce((s, t) => s + t.pnl, 0);
    const totalVolume = sessionTrades.reduce((s, t) => s + t.sizeUsd, 0);

    return {
      session,
      label,
      pnl: parseFloat(totalPnl.toFixed(2)),
      trades: sessionTrades.length,
      winRate:
        sessionTrades.length > 0 ? (wins / sessionTrades.length) * 100 : 0,
      avgPnl:
        sessionTrades.length > 0
          ? parseFloat((totalPnl / sessionTrades.length).toFixed(2))
          : 0,
      volume: parseFloat(totalVolume.toFixed(2)),
    };
  });
}

export function buildFeeBreakdown(trades: Trade[]): FeeBreakdown[] {
  const map = new Map<string, { totalFees: number; tradeCount: number }>();

  for (const trade of trades) {
    const existing = map.get(trade.symbol) ?? { totalFees: 0, tradeCount: 0 };
    map.set(trade.symbol, {
      totalFees: existing.totalFees + trade.fee,
      tradeCount: existing.tradeCount + 1,
    });
  }

  return Array.from(map.entries())
    .map(([symbol, data]) => ({
      symbol,
      totalFees: parseFloat(data.totalFees.toFixed(2)),
      tradeCount: data.tradeCount,
      avgFee: parseFloat((data.totalFees / data.tradeCount).toFixed(2)),
    }))
    .sort((a, b) => b.totalFees - a.totalFees);
}

export function buildCumulativeFees(trades: Trade[]): CumulativeFeePoint[] {
  const sorted = [...trades].sort((a, b) => a.timestamp - b.timestamp);
  let cumFees = 0;

  return sorted.map((trade) => {
    cumFees += trade.fee;
    return {
      timestamp: trade.timestamp,
      cumulativeFees: parseFloat(cumFees.toFixed(2)),
    };
  });
}

export function buildOrderTypePerformance(
  trades: Trade[]
): OrderTypePerformance[] {
  const types: ("market" | "limit")[] = ["market", "limit"];

  return types.map((orderType) => {
    const filtered = trades.filter((t) => t.orderType === orderType);
    const wins = filtered.filter((t) => t.pnl > 0).length;
    const totalPnl = filtered.reduce((s, t) => s + t.pnl, 0);
    const totalDuration = filtered.reduce((s, t) => s + t.durationSeconds, 0);

    return {
      orderType,
      trades: filtered.length,
      pnl: parseFloat(totalPnl.toFixed(2)),
      winRate: filtered.length > 0 ? (wins / filtered.length) * 100 : 0,
      avgPnl:
        filtered.length > 0
          ? parseFloat((totalPnl / filtered.length).toFixed(2))
          : 0,
      avgDuration:
        filtered.length > 0 ? totalDuration / filtered.length : 0,
    };
  });
}
