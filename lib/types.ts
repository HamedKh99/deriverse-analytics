export type TradeSide = "long" | "short";
export type TradeStatus = "open" | "closed" | "liquidated";
export type OrderType = "market" | "limit";
export type DateRange = "last7" | "last30" | "all";
export type TradingSession = "asian" | "european" | "us";

export interface Trade {
  /** UUID for mock, Transaction Signature for real */
  id: string;
  /** Unix timestamp (milliseconds) */
  timestamp: number;
  /** e.g., "SOL-PERP", "BTC-PERP", "ETH-PERP" */
  symbol: string;
  side: TradeSide;
  /** Position size in USD */
  sizeUsd: number;
  /** e.g., 2, 5, 10, 20 */
  leverage: number;
  entryPrice: number;
  exitPrice: number;
  /** Realized PnL in USD */
  pnl: number;
  /** Trading fees paid in USD */
  fee: number;
  /** Percentage return (e.g., 5.2 means +5.2%) */
  roi: number;
  /** Time held in seconds */
  durationSeconds: number;
  status: TradeStatus;
  /** Market or limit order */
  orderType: OrderType;
  /** User annotation — stored in Zustand (session-scoped) */
  notes?: string;
}

export interface AnalyticsSummary {
  totalPnl: number;
  /** 0-100 percentage */
  winRate: number;
  /** Gross Profit / Gross Loss (Infinity if no losses) */
  profitFactor: number;
  totalFees: number;
  totalTrades: number;
  /** Average trade duration in seconds */
  avgDuration: number;
  /** Peak-to-trough drawdown in USD */
  maxDrawdown: number;
  /** Best single trade PnL */
  bestTrade: number;
  /** Worst single trade PnL */
  worstTrade: number;
  /** Average PnL per trade */
  avgPnl: number;

  totalVolume: number;
  avgPositionSize: number;

  winCount: number;
  lossCount: number;
  avgWin: number;
  avgLoss: number;

  longCount: number;
  shortCount: number;
  longPnl: number;
  shortPnl: number;
  longWinRate: number;
  shortWinRate: number;
}

export interface EquityPoint {
  timestamp: number;
  cumulativePnl: number;
  drawdown: number;
}

export interface DailyPnl {
  /** Date string "YYYY-MM-DD" */
  date: string;
  pnl: number;
  trades: number;
  volume: number;
}

export interface HourlyPerformance {
  /** 0-23 */
  hour: number;
  pnl: number;
  trades: number;
  winRate: number;
}

export interface SessionPerformance {
  session: TradingSession;
  label: string;
  pnl: number;
  trades: number;
  winRate: number;
  avgPnl: number;
  volume: number;
}

export interface FeeBreakdown {
  symbol: string;
  totalFees: number;
  tradeCount: number;
  avgFee: number;
}

export interface CumulativeFeePoint {
  timestamp: number;
  cumulativeFees: number;
}

export interface OrderTypePerformance {
  orderType: OrderType;
  trades: number;
  pnl: number;
  winRate: number;
  avgPnl: number;
  avgDuration: number;
}

