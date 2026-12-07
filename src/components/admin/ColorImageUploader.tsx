"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { Upload, Trash2, Plus, AlertCircle, Sparkles } from "lucide-react";
import { ProductImageItem } from "@/types";

interface ColorImageUploaderProps {
  gallery: ProductImageItem[];
  availableColors: string[];
  onChange: (gallery: ProductImageItem[]) => void;
}

export function ColorImageUploader({
  gallery,
  availableColors,
  onChange,
}: ColorImageUploaderProps) {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const colorsList = availableColors
    .map((c) => c.trim())
    .filter(Boolean);

  const handleFileUpload = (file: File) => {
    setErrorMsg(null);
    if (!file.type.startsWith("image/")) {
      setErrorMsg("Apenas arquivos de imagem são permitidos.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg("A imagem deve ter no máximo 5MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      if (dataUrl) {
        // Encontrar uma cor ainda não atribuída ou usar a primeira
        const assignedColors = gallery.map((g) => g.colorName).filter(Boolean);
        const freeColor = colorsList.find((c) => !assignedColors.includes(c)) || colorsList[0] || null;

        const newItem: ProductImageItem = {
          imageUrl: dataUrl,
          colorName: freeColor,
          isCover: gallery.length === 0,
        };

        onChange([...gallery, newItem]);
      }
    };
    reader.onerror = () => {
      setErrorMsg("Erro ao carregar o arquivo.");
    };
    reader.readAsDataURL(file);
  };

  const handleRemove = (idx: number) => {
    const updated = gallery.filter((_, i) => i !== idx);
    if (updated.length > 0 && !updated.some((item) => item.isCover)) {
      updated[0].isCover = true;
    }
    onChange(updated);
  };

  const handleSetCover = (idx: number) => {
    const updated = gallery.map((item, i) => ({
      ...item,
      isCover: i === idx,
    }));
    onChange(updated);
  };

  const handleColorChange = (idx: number, color: string) => {
    const updated = [...gallery];
    updated[idx] = {
      ...updated[idx],
      colorName: color || null,
    };
    onChange(updated);
  };

  return (
    <div className="space-y-4">
      {errorMsg && (
        <div className="p-3 bg-[#8C2727] text-[#E9E1D4] text-xs font-bold border-2 border-[#2E2E2E] flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Grid de fotos adicionadas */}
      {gallery.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {gallery.map((item, idx) => (
            <div
              key={idx}
              className={`p-3 bg-[#E9E1D4] border-2 ${
                item.isCover ? "border-[#2E2E2E] shadow-[4px_4px_0px_#8C2727]" : "border-[#7A7A7A]"
              } space-y-2`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A7A7A]">
                  Foto {idx + 1} {item.isCover && "• [Foto de Capa]"}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemove(idx)}
                  className="text-[#8C2727] hover:bg-[#8C2727]/10 p-1"
                  title="Remover foto"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="relative aspect-video w-full bg-[#ded5c5] border border-[#2E2E2E] overflow-hidden">
                <Image src={item.imageUrl} alt="" fill className="object-cover" />
              </div>

              <div className="space-y-1.5 pt-1">
                <label className="text-[10px] font-bold uppercase text-[#2E2E2E] block">
                  Vincular a qual Cor?
                </label>
                <select
                  value={item.colorName || ""}
                  onChange={(e) => handleColorChange(idx, e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs font-bold bg-[#f2ebd9] border-2 border-[#2E2E2E] text-[#2E2E2E] focus:outline-none"
                >
                  <option value="">Geral / Sem cor específica</option>
                  {colorsList.map((col) => (
                    <option key={col} value={col}>
                      Peça na Cor: {col}
                    </option>
                  ))}
                </select>

                {!item.isCover && (
                  <button
                    type="button"
                    onClick={() => handleSetCover(idx)}
                    className="text-[10px] font-bold uppercase text-[#7A7A7A] hover:text-[#2E2E2E] underline mt-1 block"
                  >
                    Definir como foto principal (capa)
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Botão de upload de nova foto */}
      <input
        type="file"
        ref={fileInputRef}
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFileUpload(file);
          if (fileInputRef.current) fileInputRef.current.value = "";
        }}
      />

      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        className="w-full py-4 border-2 border-dashed border-[#2E2E2E] bg-[#f2ebd9] hover:bg-[#eae1cd] flex flex-col items-center justify-center gap-1.5 text-[#2E2E2E] transition-colors"
      >
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
          <Upload className="w-4 h-4 text-[#8C2727]" />
          <span>+ Adicionar Foto do Ensaio</span>
        </div>
        <span className="text-[10px] text-[#7A7A7A]">
          Suba fotos de ângulos diferentes ou da peça em cada cor (JPG, PNG, WebP até 5MB)
        </span>
      </button>
    </div>
  );
}

