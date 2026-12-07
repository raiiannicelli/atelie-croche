"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { INITIAL_STORE_SETTINGS } from "@/data/mock-products";
import {
  ArrowLeft,
  Save,
  Check,
  Phone,
  DollarSign,
  MessageCircle,
  Loader2,
  FolderPlus,
  Trash2,
  Tag,
  AlertCircle,
} from "lucide-react";
import {
  getStoreSettingsAction,
  updateStoreSettingsAction,
  getCategoriesAction,
  createCategoryAction,
  deleteCategoryAction,
} from "@/app/actions/store";

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  productsCount?: number;
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState(INITIAL_STORE_SETTINGS);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [addingCategory, setAddingCategory] = useState(false);
  const [deletingCategoryId, setDeletingCategoryId] = useState<string | null>(null);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [storeData, catData] = await Promise.all([
          getStoreSettingsAction(),
          getCategoriesAction(),
        ]);
        if (storeData) setSettings(storeData);
        if (catData) setCategories(catData.filter((c: CategoryItem) => c.slug !== "todas"));
      } catch (err) {
        console.error("Erro ao carregar dados:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveError(null);
    setSaved(false);
    try {
      const res = await updateStoreSettingsAction(settings);
      if (res.success) {
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
      } else {
        setSaveError(res.error || "Erro ao salvar configurações.");
      }
    } catch (err) {
      console.error("Erro ao salvar:", err);
      setSaveError("Erro inesperado ao salvar configurações.");
    } finally {
      setSaving(false);
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    setAddingCategory(true);
    setCategoryError(null);

    try {
      const res = await createCategoryAction(newCategoryName);
      if (res.success && res.category) {
        setCategories((prev) => [
          ...prev,
          {
            id: res.category.id,
            name: res.category.name,
            slug: res.category.slug,
            productsCount: 0,
          },
        ]);
        setNewCategoryName("");
      } else if (res.error) {
        setCategoryError(res.error);
      }
    } catch (err) {
      setCategoryError("Erro ao cadastrar categoria.");
    } finally {
      setAddingCategory(false);
    }
  };

  const handleDeleteCategory = async (catId: string, name: string) => {
    if (!confirm(`Deseja remover a categoria "${name}"? As peças permanecerão cadastradas no ateliê.`)) {
      return;
    }

    setDeletingCategoryId(catId);
    try {
      const res = await deleteCategoryAction(catId);
      if (res.success) {
        setCategories((prev) => prev.filter((c) => c.id !== catId));
      }
    } catch (err) {
      console.error("Erro ao excluir categoria:", err);
    } finally {
      setDeletingCategoryId(null);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#E9E1D4] flex flex-col">
      <AdminHeader />

      <main className="max-w-2xl w-full mx-auto p-4 md:p-8 space-y-8 flex-1">
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#2E2E2E] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Voltar para Lista de Peças</span>
        </Link>

        <div className="border-b-2 border-[#2E2E2E] pb-3">
          <h1 className="text-2xl md:text-3xl font-bold uppercase tracking-tight text-[#2E2E2E]">
            CONFIGURAÇÕES DO ATELIÊ
          </h1>
          <p className="text-xs text-[#7A7A7A] uppercase font-bold tracking-wider">
            [Atualize seu WhatsApp, Chave PIX e gerencie Categorias]
          </p>
        </div>

        {saved && (
          <div className="p-4 bg-[#6B8E23] text-[#E9E1D4] font-bold text-sm border-2 border-[#2E2E2E] shadow-[4px_4px_0px_#2E2E2E] flex items-center gap-2">
            <Check className="w-5 h-5 text-[#B5A642]" />
            <span>Configurações salvas! Novos pedidos no WhatsApp usarão este número.</span>
          </div>
        )}

        {saveError && (
          <div className="p-4 bg-[#8C2727] text-[#E9E1D4] font-bold text-sm border-2 border-[#2E2E2E] shadow-[4px_4px_0px_#2E2E2E] flex items-center gap-2">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{saveError}</span>
          </div>
        )}

        {/* Bloco 1: Informações Gerais da Loja */}
        <form
          onSubmit={handleSubmit}
          className="bg-[#f2ebd9] border-4 border-[#2E2E2E] shadow-[6px_6px_0px_#2E2E2E] p-6 space-y-5"
        >
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#2E2E2E] border-b-2 border-[#2E2E2E] pb-2 flex items-center gap-2">
            <Phone className="w-4 h-4 text-[#8C2727]" />
            <span>Dados de Atendimento & Checkout</span>
          </h2>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-[#2E2E2E] block mb-1">
              Nome do Ateliê / Loja *
            </label>
            <input
              type="text"
              required
              value={settings.name}
              onChange={(e) => setSettings({ ...settings, name: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-[#E9E1D4] border-2 border-[#2E2E2E] text-[#2E2E2E] focus:outline-none focus:ring-2 focus:ring-[#8C2727]"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-[#2E2E2E] block mb-1 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#6B8E23]" />
              <span>Número do WhatsApp para Pedidos (com DDD) *</span>
            </label>
            <input
              type="tel"
              required
              placeholder="Ex: 43984053641"
              value={settings.whatsappNumber}
              onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-[#E9E1D4] border-2 border-[#2E2E2E] text-[#2E2E2E] focus:outline-none focus:ring-2 focus:ring-[#8C2727]"
            />
            <span className="text-[10px] text-[#7A7A7A] mt-1 block">
              Todos os botões &ldquo;Finalizar no WhatsApp&rdquo; do catálogo abrirão conversa com este número.
            </span>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-[#2E2E2E] block mb-1 flex items-center gap-1.5">
              <DollarSign className="w-3.5 h-3.5 text-[#B5A642]" />
              <span>Chave PIX do Ateliê (Opcional)</span>
            </label>
            <input
              type="text"
              placeholder="Ex: contato@ateliecroche.com.br ou CNPJ/CPF"
              value={settings.pixKey || ""}
              onChange={(e) => setSettings({ ...settings, pixKey: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-[#E9E1D4] border-2 border-[#2E2E2E] text-[#2E2E2E] focus:outline-none focus:ring-2 focus:ring-[#8C2727]"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-[#2E2E2E] block mb-1 flex items-center gap-1.5">
              <MessageCircle className="w-3.5 h-3.5 text-[#8C2727]" />
              <span>Texto Inicial de Saudação do WhatsApp</span>
            </label>
            <textarea
              rows={2}
              value={settings.greetingMessage || ""}
              onChange={(e) => setSettings({ ...settings, greetingMessage: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-[#E9E1D4] border-2 border-[#2E2E2E] text-[#2E2E2E] focus:outline-none focus:ring-2 focus:ring-[#8C2727]"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-[#2E2E2E] block mb-1">
              Perfil do Instagram
            </label>
            <input
              type="text"
              placeholder="@seuateliê"
              value={settings.instagramHandle || ""}
              onChange={(e) => setSettings({ ...settings, instagramHandle: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-[#E9E1D4] border-2 border-[#2E2E2E] text-[#2E2E2E] focus:outline-none focus:ring-2 focus:ring-[#8C2727]"
            />
          </div>

          <div className="pt-4 border-t-2 border-[#2E2E2E] flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3 bg-[#2E2E2E] text-[#E9E1D4] font-bold text-xs uppercase tracking-wider border-2 border-[#2E2E2E] shadow-[4px_4px_0px_#8C2727] hover:bg-[#3d3d3d] active:translate-x-[2px] active:translate-y-[2px] flex items-center gap-2 transition-all disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#B5A642]" />
              ) : (
                <Save className="w-4 h-4 text-[#B5A642]" />
              )}
              <span>{saving ? "Salvando..." : "Salvar Alterações"}</span>
            </button>
          </div>
        </form>

        {/* Bloco 2: Gestão de Categorias de Crochê */}
        <div className="bg-[#f2ebd9] border-4 border-[#2E2E2E] shadow-[6px_6px_0px_#2E2E2E] p-6 space-y-5">
          <div className="border-b-2 border-[#2E2E2E] pb-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#2E2E2E] flex items-center gap-2">
              <Tag className="w-4 h-4 text-[#B5A642]" />
              <span>Categorias do Catálogo</span>
            </h2>
            <p className="text-[11px] text-[#7A7A7A] mt-1 font-semibold uppercase">
              [Adicione novas categorias para organizar suas peças na vitrine e nos formulários]
            </p>
          </div>

          {/* Formulário de Nova Categoria */}
          <form onSubmit={handleAddCategory} className="space-y-3">
            {categoryError && (
              <div className="p-2.5 bg-[#8C2727] text-[#E9E1D4] text-xs font-bold border-2 border-[#2E2E2E] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{categoryError}</span>
              </div>
            )}
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Ex: Tapetes & Passadeiras, Sousplat Festivo..."
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                className="flex-1 px-3.5 py-2.5 text-sm bg-[#E9E1D4] border-2 border-[#2E2E2E] text-[#2E2E2E] focus:outline-none focus:ring-2 focus:ring-[#8C2727]"
              />
              <button
                type="submit"
                disabled={addingCategory || !newCategoryName.trim()}
                className="px-4 py-2.5 bg-[#6B8E23] text-[#E9E1D4] font-bold text-xs uppercase tracking-wider border-2 border-[#2E2E2E] shadow-[3px_3px_0px_#2E2E2E] hover:bg-[#58751c] active:translate-x-[2px] active:translate-y-[2px] flex items-center gap-1.5 disabled:opacity-50 transition-all"
              >
                {addingCategory ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <FolderPlus className="w-4 h-4" />
                )}
                <span>Acrescentar</span>
              </button>
            </div>
          </form>

          {/* Lista de Categorias Ativas */}
          <div className="space-y-2 pt-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A7A7A] block">
              Categorias Existentes ({categories.length})
            </span>
            {categories.length === 0 ? (
              <p className="text-xs text-[#7A7A7A] italic">Nenhuma categoria cadastrada.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="p-3 bg-[#E9E1D4] border-2 border-[#2E2E2E] flex items-center justify-between shadow-[2px_2px_0px_#2E2E2E]"
                  >
                    <div>
                      <p className="text-xs font-bold uppercase text-[#2E2E2E]">{cat.name}</p>
                      <p className="text-[10px] text-[#7A7A7A]">
                        {cat.productsCount !== undefined ? `${cat.productsCount} peça(s)` : cat.slug}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(cat.id, cat.name)}
                      disabled={deletingCategoryId === cat.id}
                      className="p-1.5 text-[#8C2727] hover:bg-[#8C2727]/10 border border-transparent hover:border-[#8C2727] transition-colors"
                      title="Remover Categoria"
                    >
                      {deletingCategoryId === cat.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
