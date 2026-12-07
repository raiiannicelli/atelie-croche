"use client";

import React from "react";
import Link from "next/link";
import { ShoppingBag, Scissors } from "lucide-react";
import { useCartStore } from "@/lib/store/useCartStore";

interface HeaderProps {
  storeName?: string;
  instagramHandle?: string;
}

export const Header: React.FC<HeaderProps> = ({
  storeName = "ATELIÊ FIO & TRAMA",
  instagramHandle = "@ateliefioetrama",
}) => {
  const { openCart, getTotalItems } = useCartStore();
  const totalItems = getTotalItems();

  return (
    <header className="sticky top-0 z-40 bg-[#E9E1D4] border-b-2 border-[#2E2E2E] shadow-[0_2px_0px_#2E2E2E]">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Brand / Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#2E2E2E] text-[#E9E1D4] flex items-center justify-center border border-[#2E2E2E] shadow-[2px_2px_0px_#8C2727]">
            <Scissors className="w-5 h-5 text-[#B5A642]" />
          </div>
          <div>
            <Link href="/" className="group">
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-[#2E2E2E] flex items-center gap-2">
                {storeName}
              </h1>
              <p className="text-xs text-[#7A7A7A] uppercase tracking-wider font-semibold">
                [Peças Autorais Feitas à Mão] • {instagramHandle}
              </p>
            </Link>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          {/* Cart Trigger Button */}
          <button
            onClick={openCart}
            className="relative flex items-center gap-2 px-4 py-2 bg-[#2E2E2E] text-[#E9E1D4] font-bold text-sm border-2 border-[#2E2E2E] shadow-[3px_3px_0px_#8C2727] hover:shadow-[4px_4px_0px_#8C2727] active:translate-x-[1px] active:translate-y-[1px] transition-all"
            aria-label="Abrir Sacola de Peças"
          >
            <ShoppingBag className="w-4 h-4 text-[#B5A642]" />
            <span className="hidden sm:inline">SACOLA</span>
            <span className="bg-[#B5A642] text-[#2E2E2E] text-xs font-bold px-2 py-0.5 rounded-none border border-[#2E2E2E]">
              {totalItems}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
