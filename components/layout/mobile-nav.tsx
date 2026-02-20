"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { WalletButton } from "@/components/web3/wallet-button";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface MobileNavProps {
  open: boolean;
  onClose: () => void;
  navItems: { href: string; label: string; icon: LucideIcon }[];
}

export function MobileNav({ open, onClose, navItems }: MobileNavProps) {
  const pathname = usePathname();

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent side="left" className="w-72">
        <SheetHeader>
          <SheetTitle className="text-left">Deriverse Analytics</SheetTitle>
        </SheetHeader>

        <nav className="mt-6 flex flex-col gap-1">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} onClick={onClose}>
              <Button
                variant={pathname === item.href ? "secondary" : "ghost"}
                className={cn(
                  "w-full justify-start gap-3",
                  pathname === item.href && "font-semibold"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Button>
            </Link>
          ))}
        </nav>

        <div className="mt-6 border-t pt-4">
          <WalletButton />
        </div>
      </SheetContent>
    </Sheet>
  );
}
