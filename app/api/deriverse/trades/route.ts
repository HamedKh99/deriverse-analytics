import { NextResponse, type NextRequest } from "next/server";
import { createSolanaRpc, type Address } from "@solana/kit";
import { getEngineState } from "@/lib/deriverse/engine";
import { decodeTransactions } from "@/lib/deriverse/decoder";
import {
  DERIVERSE_CONFIG,
  SOLANA_RPC_ENDPOINT,
} from "@/lib/constants";

const BASE58_REGEX = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const BATCH_SIZE = 20;
const BATCH_DELAY_MS = 200;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const wallet = body.wallet as string;

    if (!wallet || !BASE58_REGEX.test(wallet)) {
      return NextResponse.json(
        { error: "Invalid wallet address" },
        { status: 400 }
      );
    }

    const engineState = await getEngineState();
    const rpc = createSolanaRpc(SOLANA_RPC_ENDPOINT);
    const programId = DERIVERSE_CONFIG.programId;

    const signaturesResponse = await rpc
      .getSignaturesForAddress(wallet as Address<string>, {
        limit: DERIVERSE_CONFIG.maxTransactionsPerFetch,
      })
      .send();

    if (!signaturesResponse || signaturesResponse.length === 0) {
      return NextResponse.json([]);
    }

    const rawTransactions: {
      signature: string;
      timestamp: number;
      logs: string[];
    }[] = [];

    for (let i = 0; i < signaturesResponse.length; i += BATCH_SIZE) {
      const batch = signaturesResponse.slice(i, i + BATCH_SIZE);

      const txPromises = batch.map(async (sig) => {
        try {
          const tx = await rpc
            .getTransaction(sig.signature, {
              maxSupportedTransactionVersion: 0,
            })
            .send();

          if (!tx?.meta?.logMessages) return null;

          const involvesDeriverse = tx.meta.logMessages.some(
            (log: string) => log.includes(programId)
          );
          if (!involvesDeriverse) return null;

          return {
            signature: sig.signature as string,
            timestamp: Number(sig.blockTime ?? 0),
            logs: tx.meta.logMessages as string[],
          };
        } catch {
          return null;
        }
      });

      const results = await Promise.all(txPromises);
      for (const r of results) {
        if (r) rawTransactions.push(r);
      }

      if (i + BATCH_SIZE < signaturesResponse.length) {
        await sleep(BATCH_DELAY_MS);
      }
    }

    if (rawTransactions.length === 0) {
      return NextResponse.json([]);
    }

    const trades = decodeTransactions(engineState, rawTransactions);

    return NextResponse.json(trades);
  } catch (error) {
    console.error("[Deriverse API] Error:", error);

    const message =
      error instanceof Error ? error.message : "Unknown error occurred";

    return NextResponse.json(
      {
        error: "Failed to fetch trading data",
        message:
          process.env.NODE_ENV === "development"
            ? message
            : "An error occurred while fetching your trading history. Please try again.",
      },
      { status: 500 }
    );
  }
}
