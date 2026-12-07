import { describe, it, expect, beforeEach } from "vitest";
import { useCartStore } from "../useCartStore";

describe("useCartStore — Sacola Local Zustand", () => {
  beforeEach(() => {
    useCartStore.setState({ items: [], isOpen: false });
  });

  it("adiciona item, incrementa quantidade para mesma variante e calcula totais", () => {
    const store = useCartStore.getState();

    store.addItem({
      productId: "p1",
      title: "Bolsa Clutch",
      price: 189,
      imageUrl: "https://example.com/1.webp",
      selectedColor: "Terracota",
      selectedSize: "M",
      isMadeToOrder: false,
    });

    expect(useCartStore.getState().isOpen).toBe(true);
    expect(useCartStore.getState().getTotalItems()).toBe(1);
    expect(useCartStore.getState().getTotalAmount()).toBe(189);

    // Adiciona mesma variante
    useCartStore.getState().addItem({
      productId: "p1",
      title: "Bolsa Clutch",
      price: 189,
      imageUrl: "https://example.com/1.webp",
      selectedColor: "Terracota",
      selectedSize: "M",
      isMadeToOrder: false,
    });

    expect(useCartStore.getState().getTotalItems()).toBe(2);
    expect(useCartStore.getState().getTotalAmount()).toBe(378);
  });

  it("atualiza quantidade, remove item quando chega a 0 e limpa sacola", () => {
    useCartStore.getState().addItem({
      productId: "p2",
      title: "Sousplat",
      price: 35,
      imageUrl: "https://example.com/2.webp",
      isMadeToOrder: true,
      productionDays: 5,
    });

    const itemId = useCartStore.getState().items[0].id;
    useCartStore.getState().updateQuantity(itemId, 2);
    expect(useCartStore.getState().getTotalItems()).toBe(3);

    useCartStore.getState().updateQuantity(itemId, -3);
    expect(useCartStore.getState().items).toHaveLength(0);

    useCartStore.getState().addItem({
      productId: "p3",
      title: "Tapete",
      price: 120,
      imageUrl: "https://example.com/3.webp",
      isMadeToOrder: false,
    });
    useCartStore.getState().removeItem(useCartStore.getState().items[0].id);
    expect(useCartStore.getState().items).toHaveLength(0);

    useCartStore.getState().toggleCart();
    expect(useCartStore.getState().isOpen).toBe(false);
    useCartStore.getState().clearCart();
    expect(useCartStore.getState().items).toEqual([]);
    expect(useCartStore.getState().getTotalItems()).toBe(0);
    expect(useCartStore.getState().getTotalAmount()).toBe(0);
  });
});
