"use client";

import React from "react";
import Image from "next/image";
import { X, Plus, Minus, Trash2, Send, ShoppingBag, AlertCircle } from "lucide-react";
import { useCartStore } from "@/lib/store/useCartStore";
import { formatCurrency } from "@/lib/utils";
import { buildWhatsAppOrderUrl } from "@/lib/whatsapp";

interface CartDrawerProps {
  whatsappNumber?: string;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  whatsappNumber = "11998765432",
}) => {
  const {
    items,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
    customerName,
    setCustomerName,
    customerNote,
    setCustomerNote,
    getTotalAmount,
  } = useCartStore();

  if (!isOpen) return null;

  const totalAmount = getTotalAmount();

  const handleCheckoutWhatsApp = () => {
    if (items.length === 0) return;

    const url = buildWhatsAppOrderUrl({
      phone: whatsappNumber,
      items,
      total: totalAmount,
      customerName,
      customerNote,
    });

    window.open(url, "_blank");
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-[#2E2E2E]/80 backdrop-blur-sm animate-fade-in">
      <div className="absolute inset-0" onClick={closeCart} />

      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#E9E1D4] border-l-4 border-[#2E2E2E] shadow-[-8px_0px_0px_#2E2E2E] flex flex-col justify-between">
          {/* Header */}
          <div className="p-4 border-b-2 border-[#2E2E2E] bg-[#E9E1D4] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#8C2727]" />
              <h2 className="text-lg font-bold text-[#2E2E2E] tracking-tight">
                SUA SACOLA DE CROCHÊ
              </h2>
            </div>
            <button
              onClick={closeCart}
              className="p-1.5 bg-[#2E2E2E] text-[#E9E1D4] hover:bg-[#8C2727] border border-[#2E2E2E] transition-colors"
              aria-label="Fechar Sacola"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {items.length === 0 ? (
              <div className="py-16 text-center space-y-3">
                <div className="w-16 h-16 mx-auto bg-[#ded5c5] border-2 border-[#2E2E2E] flex items-center justify-center text-[#7A7A7A]">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <p className="text-sm font-bold text-[#2E2E2E]">
                  Sua sacola ainda está vazia.
                </p>
                <p className="text-xs text-[#7A7A7A] max-w-xs mx-auto">
                  Navegue pela vitrine e escolha as peças artesanais que você mais gostou!
                </p>
                <button
                  onClick={closeCart}
                  className="mt-3 px-4 py-2 bg-[#2E2E2E] text-[#E9E1D4] font-bold text-xs uppercase border border-[#2E2E2E] shadow-[2px_2px_0px_#8C2727]"
                >
                  Ver Catálogo
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 bg-[#f2ebd9] border-2 border-[#2E2E2E] shadow-[3px_3px_0px_#2E2E2E] flex gap-3 relative"
                  >
                    {/* Thumbnail */}
                    <div className="relative w-16 h-16 bg-[#ded5c5] border border-[#2E2E2E] overflow-hidden flex-shrink-0">
                      <Image
                        src={item.imageUrl}
                        alt={item.title}
                        fill
                        className="object-cover"
                      />
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-1">
                        <h3 className="text-xs md:text-sm font-bold text-[#2E2E2E] truncate">
                          {item.title}
                        </h3>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-[#7A7A7A] hover:text-[#8C2727] p-1"
                          title="Remover peça"
                          aria-label="Remover peça"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {item.selectedColor && (
                        <span className="text-[10px] font-bold text-[#7A7A7A] uppercase block">
                          Cor: {item.selectedColor}
                        </span>
                      )}

                      {item.isMadeToOrder ? (
                        <span className="text-[9px] font-bold text-[#B5A642] block">
                          *Sob Encomenda ({item.productionDays || 5} dias)
                        </span>
                      ) : (
                        <span className="text-[9px] font-bold text-[#6B8E23] block">
                          *Pronta Entrega
                        </span>
                      )}

                      {/* Quantity & Subtotal */}
                      <div className="mt-2 flex items-center justify-between">
                        <div className="flex items-center border border-[#2E2E2E] bg-[#E9E1D4]">
                          <button
                            onClick={() => updateQuantity(item.id, -1)}
                            className="px-2 py-0.5 text-xs font-bold hover:bg-[#ded5c5]"
                            aria-label="Diminuir quantidade"
                          >
                            <Minus className="w-2.5 h-2.5" />
                          </button>
                          <span className="px-2 text-xs font-bold text-[#2E2E2E]">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, 1)}
                            className="px-2 py-0.5 text-xs font-bold hover:bg-[#ded5c5]"
                            aria-label="Aumentar quantidade"
                          >
                            <Plus className="w-2.5 h-2.5" />
                          </button>
                        </div>

                        <span className="text-xs font-bold text-[#2E2E2E]">
                          {formatCurrency(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Optional Customer Inputs */}
                <div className="pt-2 border-t border-dashed border-[#7A7A7A] space-y-2.5">
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-[#2E2E2E] block mb-1">
                      Seu Nome (Opcional):
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Mariana Silva"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-3 py-1.5 text-xs bg-[#f2ebd9] border-2 border-[#2E2E2E] text-[#2E2E2E] focus:outline-none focus:ring-1 focus:ring-[#8C2727]"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-[#2E2E2E] block mb-1">
                      Observação / CEP para Frete:
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Ex: Gostaria de saber o valor do frete para o CEP..."
                      value={customerNote}
                      onChange={(e) => setCustomerNote(e.target.value)}
                      className="w-full px-3 py-1.5 text-xs bg-[#f2ebd9] border-2 border-[#2E2E2E] text-[#2E2E2E] focus:outline-none focus:ring-1 focus:ring-[#8C2727]"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer & WhatsApp Checkout */}
          {items.length > 0 && (
            <div className="p-4 bg-[#E9E1D4] border-t-2 border-[#2E2E2E] space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="font-bold uppercase tracking-wider text-[#7A7A7A]">
                  Total Estimado:
                </span>
                <span className="text-xl font-bold text-[#2E2E2E]">
                  {formatCurrency(totalAmount)}
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-[10px] text-[#7A7A7A]">
                <AlertCircle className="w-3.5 h-3.5 text-[#B5A642] flex-shrink-0" />
                <span>
                  O pagamento via PIX e a taxa de envio são combinados no WhatsApp.
                </span>
              </div>

              <button
                onClick={handleCheckoutWhatsApp}
                className="w-full py-3.5 bg-[#6B8E23] text-[#E9E1D4] font-bold text-sm uppercase tracking-wider border-2 border-[#2E2E2E] shadow-[4px_4px_0px_#2E2E2E] hover:bg-[#5a781d] active:translate-x-[2px] active:translate-y-[2px] flex items-center justify-center gap-2 transition-all"
              >
                <Send className="w-4 h-4 text-[#B5A642]" />
                <span>Concluir Pedido no WhatsApp</span>
              </button>

              <button
                onClick={clearCart}
                className="w-full text-center text-[11px] font-bold text-[#8C2727] hover:underline"
              >
                Limpar Sacola
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
