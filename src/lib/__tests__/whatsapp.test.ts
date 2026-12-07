import { describe, it, expect } from "vitest";
import { buildWhatsAppOrderUrl, generateOrderCode } from "../whatsapp";

describe("whatsapp.ts — Formatador de Pedido WhatsApp", () => {
  it("generateOrderCode gera código no formato #PED-XXXX", () => {
    const code = generateOrderCode();
    expect(code).toMatch(/^#PED-\d{4}$/);
  });

  it("buildWhatsAppOrderUrl gera URL codificada com DDI 55, variantes e cliente", () => {
    const url = buildWhatsAppOrderUrl({
      phone: "(11) 98765-4321",
      items: [
        {
          id: "1-Terracota-M",
          productId: "1",
          title: "Bolsa Clutch Náutica",
          price: 189,
          imageUrl: "https://example.com/1.webp",
          selectedColor: "Terracota",
          selectedSize: "M",
          isMadeToOrder: false,
          quantity: 1,
        },
        {
          id: "2-Cru-unico",
          productId: "2",
          title: "Sousplat Rendado",
          price: 35,
          imageUrl: "https://example.com/2.webp",
          selectedColor: "Cru",
          isMadeToOrder: true,
          productionDays: 7,
          quantity: 2,
        },
      ],
      total: 259,
      customerName: "Beatriz Lins",
      customerNote: "Entregar no sábado",
    });

    expect(url.startsWith("https://wa.me/5511987654321?text=")).toBe(true);
    const decoded = decodeURIComponent(url.split("?text=")[1]);
    expect(decoded).toContain("1x Bolsa Clutch Náutica (Cor: Terracota | Tam: M)");
    expect(decoded).toContain("[Pronta Entrega]");
    expect(decoded).toContain("2x Sousplat Rendado (Cor: Cru)");
    expect(decoded).toContain("[Sob Encomenda - 7d]");
    expect(decoded).toContain("*Cliente:* Beatriz Lins");
    expect(decoded).toContain("*Observação:* Entregar no sábado");
    expect(decoded).toContain("259,00");
  });

  it("não duplica prefixo 55 quando já informado", () => {
    const url = buildWhatsAppOrderUrl({
      phone: "5543984053641",
      items: [],
      total: 0,
    });
    expect(url.startsWith("https://wa.me/5543984053641?text=")).toBe(true);
  });
});

