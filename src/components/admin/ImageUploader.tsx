"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { Upload, Check, Trash2, Image as ImageIcon, Sparkles, AlertCircle } from "lucide-react";

interface ImageUploaderProps {
  value: string;
  onChange: (url: string) => void;
}

const DEFAULT_MEDIA_LIBRARY = [
  "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1584992236310-6edddc08acff?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1559454403-b8fb88521f11?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1575032617751-6ddec2089882?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1615873968403-89e068629265?auto=format&fit=crop&w=800&q=80",
];

const STORAGE_KEY = "atelie_croche_media_library";

export function ImageUploader({ value, onChange }: ImageUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [library, setLibrary] = useState<string[]>(DEFAULT_MEDIA_LIBRARY);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Carregar biblioteca armazenada localmente
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setLibrary(parsed);
        }
      }
    } catch {}
  }, []);

  const saveLibrary = (newLib: string[]) => {
    setLibrary(newLib);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newLib));
    } catch (err) {
      console.warn("Storage quota exceeded or unavailable:", err);
    }
  };

  const processFile = (file: File) => {
    setUploadError(null);

    if (!file.type.startsWith("image/")) {
      setUploadError("Por favor, envie apenas arquivos de imagem (JPG, PNG, WEBP).");
      return;
    }

    // Limite de 5MB
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("A imagem é muito pesada (máximo 5MB).");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      if (dataUrl) {
        // Selecionar imagem atual
        onChange(dataUrl);

        // Adicionar na biblioteca se ainda não existir
        if (!library.includes(dataUrl)) {
          const updated = [dataUrl, ...library];
          saveLibrary(updated);
        }
      }
    };
    reader.onerror = () => {
      setUploadError("Erro ao ler o arquivo selecionado.");
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      processFile(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      processFile(file);
    }
  };

  const handleDeleteFromLibrary = (e: React.MouseEvent, imgToRemove: string) => {
    e.stopPropagation();
    const updated = library.filter((img) => img !== imgToRemove);
    saveLibrary(updated);
    if (value === imgToRemove && updated.length > 0) {
      onChange(updated[0]);
    }
  };

  return (
    <div className="space-y-4">
      {/* Drag and Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative cursor-pointer p-6 border-2 border-dashed transition-all text-center flex flex-col items-center justify-center gap-3 ${
          isDragging
            ? "border-[#8C2727] bg-[#ded5c5] scale-[1.01]"
            : "border-[#2E2E2E] bg-[#E9E1D4] hover:bg-[#ded5c5]"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />

        {/* Tape decoration */}
        <div className="duct-tape px-3 py-0.5 text-[10px] font-bold text-[#2E2E2E] uppercase">
          {isDragging ? "SOLTE A FOTO AQUI" : "ARRASTE E SOLTE OU CLIQUE PARA ENVIAR"}
        </div>

        <div className="w-12 h-12 bg-[#2E2E2E] text-[#E9E1D4] flex items-center justify-center border-2 border-[#2E2E2E] shadow-[3px_3px_0px_#8C2727]">
          <Upload className={`w-5 h-5 ${isDragging ? "text-[#8C2727] animate-bounce" : "text-[#B5A642]"}`} />
        </div>

        <div className="space-y-1">
          <p className="text-xs font-bold uppercase text-[#2E2E2E]">
            Arraste sua foto para esta área
          </p>
          <p className="text-[10px] text-[#7A7A7A] uppercase font-semibold">
            [Suporta JPG, PNG ou WEBP até 5MB • Fica salva na sua biblioteca]
          </p>
        </div>
      </div>

      {/* Error Notice */}
      {uploadError && (
        <div className="p-3 bg-[#8C2727] text-[#E9E1D4] text-xs font-bold border-2 border-[#2E2E2E] flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

      {/* Current Preview Card */}
      <div className="p-4 bg-[#f2ebd9] border-2 border-[#2E2E2E] shadow-[3px_3px_0px_#2E2E2E] flex flex-col sm:flex-row items-center gap-4">
        <div className="relative w-28 h-28 bg-[#ded5c5] border-2 border-[#2E2E2E] overflow-hidden flex-shrink-0">
          <Image
            src={value || DEFAULT_MEDIA_LIBRARY[0]}
            alt="Foto selecionada"
            fill
            className="object-cover"
          />
          <div className="absolute top-1 right-1 bg-[#6B8E23] text-[#E9E1D4] px-1.5 py-0.5 text-[9px] font-bold uppercase border border-[#2E2E2E]">
            Foto Ativa
          </div>
        </div>

        <div className="flex-1 text-xs space-y-1 text-center sm:text-left">
          <span className="font-bold uppercase text-[#2E2E2E] block">
            Foto Selecionada para a Peça
          </span>
          <p className="text-[11px] text-[#7A7A7A] leading-relaxed">
            Esta imagem será a capa da peça no catálogo público e no card enviado no WhatsApp da cliente.
          </p>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 bg-[#2E2E2E] text-[#E9E1D4] text-[10px] font-bold uppercase border border-[#2E2E2E] hover:bg-[#3d3d3d]"
          >
            <Upload className="w-3 h-3 text-[#B5A642]" />
            <span>Substituir Foto</span>
          </button>
        </div>
      </div>

      {/* Persistent Media Library Gallery */}
      <div className="p-4 bg-[#E9E1D4] border-2 border-[#2E2E2E] space-y-3">
        <div className="flex items-center justify-between border-b border-dashed border-[#7A7A7A] pb-2">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-[#8C2727]" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#2E2E2E]">
              Biblioteca de Fotos Armazenadas ({library.length})
            </span>
          </div>
          <span className="text-[10px] text-[#7A7A7A] font-semibold">
            *Clique em qualquer foto para usar na peça
          </span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-3 pt-1">
          {library.map((imgUrl, idx) => {
            const isSelected = value === imgUrl;
            return (
              <div
                key={idx}
                onClick={() => onChange(imgUrl)}
                className={`group relative aspect-square cursor-pointer border-2 transition-all overflow-hidden ${
                  isSelected
                    ? "border-[#8C2727] scale-105 shadow-[3px_3px_0px_#8C2727]"
                    : "border-[#2E2E2E] hover:border-[#8C2727]"
                }`}
              >
                <Image
                  src={imgUrl}
                  alt={`Foto ${idx + 1}`}
                  fill
                  className="object-cover"
                />

                {/* Selected Indicator */}
                {isSelected && (
                  <div className="absolute inset-0 bg-[#8C2727]/30 flex items-center justify-center">
                    <div className="w-6 h-6 bg-[#6B8E23] text-[#E9E1D4] flex items-center justify-center rounded-none border border-[#2E2E2E]">
                      <Check className="w-4 h-4 stroke-[3]" />
                    </div>
                  </div>
                )}

                {/* Delete button from library */}
                <button
                  type="button"
                  title="Remover da biblioteca"
                  onClick={(e) => handleDeleteFromLibrary(e, imgUrl)}
                  className="absolute top-1 right-1 p-1 bg-[#2E2E2E]/80 text-[#E9E1D4] hover:bg-[#8C2727] opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
