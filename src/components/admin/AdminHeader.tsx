"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Scissors, Package, PlusCircle, Settings, ExternalLink, LogOut } from "lucide-react";
import { logoutAdminAction } from "@/app/actions/auth";

export const AdminHeader: React.FC = () => {
  const pathname = usePathname();

  const navItems = [
    { label: "Peças", href: "/admin", icon: Package },
    { label: "+ Nova Peça", href: "/admin/produtos/novo", icon: PlusCircle },
    { label: "Configurações", href: "/admin/configuracoes", icon: Settings },
  ];

  return (
    <header className="bg-[#2E2E2E] text-[#E9E1D4] border-b-4 border-[#8C2727] sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-[#E9E1D4] text-[#2E2E2E] flex items-center justify-center border border-[#E9E1D4]">
            <Scissors className="w-5 h-5 text-[#8C2727]" />
          </div>
          <div>
            <span className="text-sm md:text-base font-bold tracking-tight text-[#E9E1D4] block leading-none">
              COCKPIT DA ARTESÃ
            </span>
            <span className="text-[10px] text-[#B5A642] uppercase font-bold tracking-widest">
              [Área Administrativa Zero Code]
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-2 sm:gap-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold uppercase transition-all ${
                  isActive
                    ? "bg-[#E9E1D4] text-[#2E2E2E] border border-[#E9E1D4] shadow-[2px_2px_0px_#B5A642]"
                    : "text-[#E9E1D4] hover:bg-[#3d3d3d] border border-transparent"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{item.label}</span>
              </Link>
            );
          })}

          {/* Shortcut to storefront */}
          <Link
            href="/"
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold text-[#B5A642] hover:text-[#E9E1D4] border border-[#B5A642]"
            title="Abrir Vitrine Pública"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Ver Loja</span>
          </Link>

          <button
            onClick={() => logoutAdminAction()}
            className="p-1.5 text-[#7A7A7A] hover:text-[#8C2727] transition-colors"
            title="Sair do Painel"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </nav>
      </div>
    </header>
  );
};
