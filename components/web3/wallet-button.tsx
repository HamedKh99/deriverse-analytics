"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { Button } from "@/components/ui/button";
import { Wallet, LogOut } from "lucide-react";
import { truncateAddress } from "@/lib/formatters";

export function WalletButton() {
  const { publicKey, disconnect, connected } = useWallet();
  const { setVisible } = useWalletModal();

  if (connected && publicKey) {
    return (
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" className="gap-2 text-xs">
          <Wallet className="h-3.5 w-3.5" />
          {truncateAddress(publicKey.toBase58())}
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => disconnect()}
          title="Disconnect wallet"
        >
          <LogOut className="h-3.5 w-3.5" />
        </Button>
      </div>
    );
  }

  return (
    <Button
      variant="outline"
      size="sm"
      className="gap-2"
      onClick={() => setVisible(true)}
    >
      <Wallet className="h-4 w-4" />
      Connect Wallet
    </Button>
  );
}
