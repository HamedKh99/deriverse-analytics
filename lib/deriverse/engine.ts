import {
  Engine,
  PROGRAM_ID,
  VERSION,
  type LogMessage,
} from "@deriverse/kit";
import { decodeTransactionLogs } from "@deriverse/kit/dist/engine/logs-decoder";
import { createSolanaRpc, type Address } from "@solana/kit";
import { Buffer } from "buffer";
import { DERIVERSE_CONFIG, SOLANA_RPC_ENDPOINT } from "../constants";

// Patch AutoData buffer reader to handle undersized devnet accounts where
// the program has fewer fields than the SDK expects.
function patchAutoDataBoundsCheck() {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { AutoData } = require("@deriverse/kit/dist/auto_data");
    if (!AutoData || (AutoData as Record<string, boolean>).__patched) return;

    const methods = ["readU8", "readU16", "readU32", "readI64", "readF64", "readAddress"] as const;
    const sizes: Record<string, number> = {
      readU8: 1, readU16: 2, readU32: 4, readI64: 8, readF64: 8, readAddress: 32,
    };

    for (const method of methods) {
      const original = AutoData.prototype[method];
      const size = sizes[method];
      AutoData.prototype[method] = function (this: { buffer: Buffer; offset_: number }) {
        if (this.offset_ + size > this.buffer.length) {
          const extended = Buffer.alloc(this.offset_ + size);
          this.buffer.copy(extended);
          this.buffer = extended;
        }
        return original.call(this);
      };
    }

    (AutoData as Record<string, boolean>).__patched = true;
  } catch {
  }
}

patchAutoDataBoundsCheck();

export interface EngineState {
  engine: Engine | null;
  fullyInitialized: boolean;
}

let state: EngineState | null = null;
let initPromise: Promise<EngineState> | null = null;

export async function getEngineState(): Promise<EngineState> {
  if (state) return state;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const rpc = createSolanaRpc(SOLANA_RPC_ENDPOINT);
    const programId = DERIVERSE_CONFIG.programId as Address<string>;

    const engine = new Engine(rpc, {
      programId,
      version: DERIVERSE_CONFIG.version,
      commitment: "confirmed",
      uiNumbers: true,
    });

    console.log(
      `[Deriverse] Initializing engine — program: ${programId}, ` +
        `version: ${DERIVERSE_CONFIG.version}, rpc: ${SOLANA_RPC_ENDPOINT}`
    );

    try {
      const ok = await engine.initialize();
      if (ok) {
        console.log(
          `[Deriverse] Engine fully initialized — ` +
            `${engine.instruments.size} instruments, ${engine.tokens.size} tokens`
        );
        state = { engine, fullyInitialized: true };
        return state;
      }
    } catch (err) {
      console.warn(`[Deriverse] Full init failed, using lite decoder:`, err);
    }

    console.log(
      `[Deriverse] Using lite mode — log decoding available, no instrument resolution`
    );
    state = { engine, fullyInitialized: false };
    return state;
  })();

  return initPromise;
}

export function decodeLogs(
  engineState: EngineState,
  logs: readonly string[]
): LogMessage[] {
  if (engineState.fullyInitialized && engineState.engine) {
    return engineState.engine.logsDecode(logs);
  }

  return decodeTransactionLogs(logs, {
    instruments: new Map(),
    tokens: new Map(),
    uiNumbers: false,
  });
}

export function getSymbolForInstrId(
  engineState: EngineState,
  instrId: number
): string {
  if (!engineState.fullyInitialized || !engineState.engine) {
    return instrId === 0 ? "UNKNOWN" : `INSTR-${instrId}`;
  }

  const engine = engineState.engine;
  const instr = engine.instruments.get(instrId);
  if (!instr) return `UNKNOWN-${instrId}`;

  const header = instr.header;
  const assetToken = engine.tokens.get(header.assetTokenId);
  if (!assetToken) return `INSTR-${instrId}`;

  const assetMint = assetToken.address.toString();
  return `${resolveTokenName(assetMint)}-PERP`;
}

const KNOWN_MINTS: Record<string, string> = {
  So11111111111111111111111111111111111111112: "SOL",
  "9pan9bMn5HatX4EJdBwg9VgCa7Uz5HL8N1m5D3NdXejP": "SOL",
};

function resolveTokenName(mint: string): string {
  return KNOWN_MINTS[mint] ?? mint.slice(0, 4).toUpperCase();
}
