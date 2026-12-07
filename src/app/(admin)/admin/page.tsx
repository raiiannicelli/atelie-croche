"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { INITIAL_PRODUCTS } from "@/data/mock-products";
import { Product } from "@/types";
import { formatCurrency } from "@/lib/utils";
import {
  getProductsAction,
  deleteProductAction,
  toggleProductStockAction,
} from "@/app/actions/products";
import {
  PlusCircle,
  Clock,
  CheckCircle,
  Package,
  Trash2,
  Edit3,
  MessageSquare,
  Sparkles,
  Loader2,
  Images,
} from "lucide-react";

export default function AdminDashboardPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const fetched = await getProductsAction();
        setProducts(fetched || []);
      } catch (err) {
        console.error("Erro ao buscar peças do banco:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const totalProducts = products.length;
  const readyDeliveryCount = products.filter((p) => !p.isMadeToOrder).length;
  const madeToOrderCount = products.filter((p) => p.isMadeToOrder).length;

  const handleToggleStock = async (id: string, currentInStock: boolean) => {
    // Atualização otimista
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, inStock: !currentInStock } : p))
    );

    try {
      const res = await toggleProductStockAction(id, currentInStock);
      if (!res.success) {
        // Reverter se falhou
        setProducts((prev) =>
          prev.map((p) => (p.id === id ? { ...p, inStock: currentInStock } : p))
        );
        setNotice(res.error || "Erro ao atualizar estoque.");
        setTimeout(() => setNotice(null), 4000);
      }
    } catch {
      // Reverter
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, inStock: currentInStock } : p))
      );
    }
  };

  const handleDeleteProduct = async (id: string, title: string) => {
    if (!confirm(`Deseja remover a peça "${title}" do catálogo?`)) {
      return;
    }

    const prevProducts = products;
    setProducts((prev) => prev.filter((p) => p.id !== id));

    try {
      const res = await deleteProductAction(id);
      if (res.success) {
        setNotice(`Peça "${title}" removida do catálogo.`);
      } else {
        setProducts(prevProducts);
        setNotice(res.error || "Erro ao remover peça do catálogo.");
      }
    } catch (err) {
      console.error("Erro ao deletar:", err);
      setProducts(prevProducts);
      setNotice("Erro inesperado ao remover peça do catálogo.");
    } finally {
      setTimeout(() => setNotice(null), 4000);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#E9E1D4] flex flex-col">
      <AdminHeader />

      <main className="max-w-7xl w-full mx-auto p-4 md:p-8 space-y-6 flex-1">
        {/* Banner Alert Notice */}
        {notice && (
          <div className="p-3 bg-[#8C2727] text-[#E9E1D4] font-bold text-xs border-2 border-[#2E2E2E] shadow-[3px_3px_0px_#2E2E2E] flex items-center justify-between">
            <span>{notice}</span>
            <button onClick={() => setNotice(null)}>✕</button>
          </div>
        )}

        {/* Dashboard Top Summary */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold uppercase tracking-tight text-[#2E2E2E]">
              CATÁLOGO DE PEÇAS
            </h1>
            <p className="text-xs text-[#7A7A7A] uppercase font-bold tracking-wider">
              [Conectado ao Supabase]
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/admin/produtos/novo"
              className="flex items-center gap-2 px-4 py-2.5 bg-[#2E2E2E] text-[#E9E1D4] font-bold text-xs uppercase tracking-wider border-2 border-[#2E2E2E] shadow-[3px_3px_0px_#8C2727] hover:bg-[#3d3d3d] active:translate-x-[2px] active:translate-y-[2px] transition-all"
            >
              <PlusCircle className="w-4 h-4 text-[#B5A642]" />
              <span>Cadastrar Nova Peça</span>
            </Link>
          </div>
        </div>

        {/* KPI Metrics Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 bg-[#f2ebd9] border-2 border-[#2E2E2E] shadow-[3px_3px_0px_#2E2E2E] space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A7A7A] block">
              Total de Peças
            </span>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-bold text-[#2E2E2E]">
                {loading ? "..." : totalProducts}
              </span>
              <Package className="w-4 h-4 text-[#7A7A7A]" />
            </div>
          </div>

          <div className="p-4 bg-[#f2ebd9] border-2 border-[#2E2E2E] shadow-[3px_3px_0px_#2E2E2E] space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A7A7A] block">
              Pronta Entrega
            </span>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-bold text-[#6B8E23]">
                {loading ? "..." : readyDeliveryCount}
              </span>
              <CheckCircle className="w-4 h-4 text-[#6B8E23]" />
            </div>
          </div>

          <div className="p-4 bg-[#f2ebd9] border-2 border-[#2E2E2E] shadow-[3px_3px_0px_#2E2E2E] space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A7A7A] block">
              Sob Encomenda
            </span>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-bold text-[#B5A642]">
                {loading ? "..." : madeToOrderCount}
              </span>
              <Clock className="w-4 h-4 text-[#B5A642]" />
            </div>
          </div>

          <div className="p-4 bg-[#f2ebd9] border-2 border-[#2E2E2E] shadow-[3px_3px_0px_#2E2E2E] space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A7A7A] block">
              Pedidos no Zap (Mês)
            </span>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-bold text-[#8C2727]">24</span>
              <MessageSquare className="w-4 h-4 text-[#8C2727]" />
            </div>
          </div>
        </div>

        {/* Products Table / Cards List */}
        <div className="bg-[#E9E1D4] border-2 border-[#2E2E2E] shadow-[5px_5px_0px_#2E2E2E]">
          <div className="p-4 border-b-2 border-[#2E2E2E] bg-[#ded5c5] flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#2E2E2E]">
              Peças Ativas na Loja ({products.length})
            </span>
            <span className="text-[11px] text-[#7A7A7A] font-semibold">
              *Clique no interruptor para pausar ou no lápis para editar
            </span>
          </div>

          {loading ? (
            <div className="p-12 text-center flex flex-col items-center justify-center gap-3">
              <Loader2 className="w-6 h-6 animate-spin text-[#8C2727]" />
              <span className="text-xs font-bold uppercase tracking-wider text-[#2E2E2E]">
                Carregando catálogo do banco de dados...
              </span>
            </div>
          ) : products.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <p className="text-sm font-bold text-[#2E2E2E]">Nenhuma peça cadastrada no momento.</p>
              <Link
                href="/admin/produtos/novo"
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#2E2E2E] text-[#E9E1D4] text-xs font-bold uppercase"
              >
                <PlusCircle className="w-4 h-4 text-[#B5A642]" />
                <span>Cadastrar Primeira Peça</span>
              </Link>
            </div>
          ) : (
            <div className="divide-y-2 divide-[#2E2E2E]">
              {products.map((prod) => (
                <div
                  key={prod.id}
                  className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-[#f2ebd9] transition-colors"
                >
                  {/* Product info and photo */}
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="relative w-16 h-16 bg-[#ded5c5] border-2 border-[#2E2E2E] overflow-hidden flex-shrink-0">
                      <Image
                        src={
                          prod.images[0] ||
                          "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=400&q=80"
                        }
                        alt={prod.title}
                        fill
                        className="object-cover"
                      />
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-[#2E2E2E] truncate">
                        {prod.title}
                      </h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs font-bold text-[#2E2E2E]">
                          {formatCurrency(prod.price)}
                        </span>
                        {prod.promotionalPrice && (
                          <span className="text-[10px] text-[#8C2727] font-bold line-through">
                            {formatCurrency(prod.promotionalPrice)}
                          </span>
                        )}
                        <span className="text-[#7A7A7A] text-xs">•</span>
                        <span className="text-[10px] text-[#7A7A7A] uppercase font-bold">
                          {prod.categoryName || "Geral"}
                        </span>
                      </div>

                      <div className="mt-1 flex items-center gap-2">
                        {prod.isMadeToOrder ? (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 bg-[#B5A642] text-[#2E2E2E] border border-[#2E2E2E]">
                            Encomenda ({prod.productionDays}d)
                          </span>
                        ) : (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 bg-[#6B8E23] text-[#E9E1D4] border border-[#2E2E2E]">
                            Pronta Entrega
                          </span>
                        )}

                        {prod.availableColors && prod.availableColors.length > 0 && (
                          <span className="text-[9px] text-[#7A7A7A] font-bold">
                            {prod.availableColors.join(", ")}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Controls & Actions */}
                  <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end pt-2 sm:pt-0 border-t sm:border-t-0 border-[#7A7A7A]">
                    {/* Stock Toggle Switch */}
                    <button
                      onClick={() => handleToggleStock(prod.id, prod.inStock)}
                      className={`px-3 py-1.5 text-xs font-bold uppercase border-2 transition-all ${prod.inStock
                        ? "bg-[#6B8E23] text-[#E9E1D4] border-[#2E2E2E]"
                        : "bg-[#7A7A7A] text-[#E9E1D4] border-[#2E2E2E] line-through"
                        }`}
                    >
                      {prod.inStock ? "Visível" : "Pausado"}
                    </button>

                    {/* Actions */}
                    <div className="flex items-center gap-1.5">
                      <Link
                        href={`/admin/produtos/${prod.id}/editar`}
                        className="p-2 bg-[#E9E1D4] border border-[#2E2E2E] hover:bg-[#ded5c5] text-[#2E2E2E] transition-colors"
                        title="Editar Peça (CRUD)"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        onClick={() => handleDeleteProduct(prod.id, prod.title)}
                        className="p-2 bg-[#E9E1D4] border border-[#2E2E2E] hover:bg-[#8C2727] hover:text-[#E9E1D4] text-[#8C2727] transition-colors"
                        title="Excluir Peça (CRUD)"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
