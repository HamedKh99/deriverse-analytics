import {
  type LogMessage,
  LogType,
  type PerpPlaceOrderReportModel,
  type PerpFillOrderReportModel,
  type PerpFeesReportModel,
  type SpotPlaceOrderReportModel,
  type SpotFillOrderReportModel,
  type SpotFeesReportModel,
} from "@deriverse/kit";
import type { Trade, TradeSide, OrderType } from "../types";
import { decodeLogs, getSymbolForInstrId, type EngineState } from "./engine";

const SIDE_BID = 0;
const PRICE_DECIMALS = 1_000_000;

interface RawTransaction {
  signature: string;
  timestamp: number;
  logs: string[];
}

export function decodeTransactions(
  engineState: EngineState,
  transactions: RawTransaction[]
): Trade[] {
  const trades: Trade[] = [];
  const isLite = !engineState.fullyInitialized;

  for (const tx of transactions) {
    if (!tx.logs || tx.logs.length === 0) continue;

    let events: LogMessage[];
    try {
      events = decodeLogs(engineState, tx.logs);
    } catch {
      continue;
    }

    if (events.length === 0) continue;

    const perpTrades = extractPerpTrades(engineState, tx, events, isLite);
    const spotTrades = extractSpotTrades(engineState, tx, events, isLite);

    trades.push(...perpTrades, ...spotTrades);
  }

  return trades.sort((a, b) => b.timestamp - a.timestamp);
}

function extractPerpTrades(
  engineState: EngineState,
  tx: RawTransaction,
  events: LogMessage[],
  isLite: boolean
): Trade[] {
  const placeOrders = events.filter(
    (e) => e.tag === LogType.perpPlaceOrder
  ) as PerpPlaceOrderReportModel[];

  const fills = events.filter(
    (e) => e.tag === LogType.perpFillOrder
  ) as PerpFillOrderReportModel[];

  const feeEvents = events.filter(
    (e) => e.tag === LogType.perpFees
  ) as PerpFeesReportModel[];

  if (fills.length === 0) return [];

  const trades: Trade[] = [];

  for (let i = 0; i < fills.length; i++) {
    const fill = fills[i];
    const place = placeOrders[Math.min(i, placeOrders.length - 1)] as
      | PerpPlaceOrderReportModel
      | undefined;
    const feeEvent = feeEvents[Math.min(i, feeEvents.length - 1)] as
      | PerpFeesReportModel
      | undefined;

    const side: TradeSide = fill.side === SIDE_BID ? "long" : "short";

    const price = isLite ? fill.price / PRICE_DECIMALS : fill.price;
    const sizeContracts = Math.abs(fill.perps);
    const sizeUsd = sizeContracts * price;
    const leverage = place?.leverage ?? 1;
    const fee = feeEvent?.fees ?? 0;
    const normalizedFee = isLite ? fee / PRICE_DECIMALS : fee;
    const instrId = place?.instrId ?? 0;
    const symbol = instrId
      ? getSymbolForInstrId(engineState, instrId)
      : "SOL-PERP";
    const timestamp = place?.time
      ? place.time * 1000
      : tx.timestamp * 1000;

    const orderType: OrderType =
      place?.orderType === 1 ? "market" : "limit";

    const crncy = isLite ? fill.crncy / PRICE_DECIMALS : fill.crncy;
    const pnl = crncy ? parseFloat(crncy.toFixed(2)) : 0;

    const roi =
      sizeUsd > 0 && leverage > 0
        ? parseFloat(((pnl / (sizeUsd / leverage)) * 100).toFixed(2))
        : 0;

    trades.push({
      id: `${tx.signature}-perp-${i}`,
      timestamp,
      symbol,
      side,
      sizeUsd: parseFloat(sizeUsd.toFixed(2)),
      leverage,
      entryPrice: parseFloat(price.toFixed(6)),
      exitPrice: parseFloat(price.toFixed(6)),
      pnl,
      fee: parseFloat(normalizedFee.toFixed(4)),
      roi,
      durationSeconds: 0,
      status: "closed",
      orderType,
    });
  }

  return trades;
}

function extractSpotTrades(
  engineState: EngineState,
  tx: RawTransaction,
  events: LogMessage[],
  isLite: boolean
): Trade[] {
  const placeOrders = events.filter(
    (e) => e.tag === LogType.spotPlaceOrder
  ) as SpotPlaceOrderReportModel[];

  const fills = events.filter(
    (e) => e.tag === LogType.spotFillOrder
  ) as SpotFillOrderReportModel[];

  const feeEvents = events.filter(
    (e) => e.tag === LogType.spotFees
  ) as SpotFeesReportModel[];

  if (fills.length === 0) return [];

  const trades: Trade[] = [];

  for (let i = 0; i < fills.length; i++) {
    const fill = fills[i];
    const place = placeOrders[Math.min(i, placeOrders.length - 1)] as
      | SpotPlaceOrderReportModel
      | undefined;
    const feeEvent = feeEvents[Math.min(i, feeEvents.length - 1)] as
      | SpotFeesReportModel
      | undefined;

    const side: TradeSide = fill.side === SIDE_BID ? "long" : "short";
    const price = isLite ? fill.price / PRICE_DECIMALS : fill.price;
    const qty = Math.abs(fill.qty);
    const sizeUsd = qty * price;
    const fee = feeEvent?.fees ?? 0;
    const normalizedFee = isLite ? fee / PRICE_DECIMALS : fee;
    const instrId = place?.instrId ?? 0;
    const symbol = instrId
      ? getSymbolForInstrId(engineState, instrId).replace("-PERP", "-SPOT")
      : "SOL-SPOT";
    const timestamp = place?.time
      ? place.time * 1000
      : tx.timestamp * 1000;

    const orderType: OrderType =
      place?.orderType === 1 ? "market" : "limit";

    trades.push({
      id: `${tx.signature}-spot-${i}`,
      timestamp,
      symbol,
      side,
      sizeUsd: parseFloat(sizeUsd.toFixed(2)),
      leverage: 1,
      entryPrice: parseFloat(price.toFixed(6)),
      exitPrice: parseFloat(price.toFixed(6)),
      pnl: 0,
      fee: parseFloat(normalizedFee.toFixed(4)),
      roi: 0,
      durationSeconds: 0,
      status: "closed",
      orderType,
    });
  }

  return trades;
}
