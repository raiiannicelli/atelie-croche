import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CartItem } from "@/types";

interface CartStore {
  items: CartItem[];
  isOpen: boolean;
  customerName: string;
  customerNote: string;
  addItem: (item: Omit<CartItem, "quantity" | "id">) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, delta: number) => void;
  clearCart: () => void;
  toggleCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  setCustomerName: (name: string) => void;
  setCustomerNote: (note: string) => void;
  getTotalItems: () => number;
  getTotalAmount: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      customerName: "",
      customerNote: "",
      addItem: (newItem) => {
        const itemKey = `${newItem.productId}-${newItem.selectedColor || "padrao"}-${newItem.selectedSize || "unico"}`;
        const existing = get().items.find((i) => i.id === itemKey);

        if (existing) {
          set({
            items: get().items.map((i) =>
              i.id === itemKey ? { ...i, quantity: i.quantity + 1 } : i
            ),
            isOpen: true,
          });
        } else {
          set({
            items: [...get().items, { ...newItem, id: itemKey, quantity: 1 }],
            isOpen: true,
          });
        }
      },
      removeItem: (id) =>
        set({
          items: get().items.filter((i) => i.id !== id),
        }),
      updateQuantity: (id, delta) => {
        set({
          items: get().items
            .map((i) => (i.id === id ? { ...i, quantity: i.quantity + delta } : i))
            .filter((i) => i.quantity > 0),
        });
      },
      clearCart: () => set({ items: [], customerName: "", customerNote: "" }),
      toggleCart: () => set({ isOpen: !get().isOpen }),
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      setCustomerName: (name: string) => set({ customerName: name }),
      setCustomerNote: (note: string) => set({ customerNote: note }),
      getTotalItems: () => get().items.reduce((acc, i) => acc + i.quantity, 0),
      getTotalAmount: () =>
        get().items.reduce((acc, i) => acc + i.price * i.quantity, 0),
    }),
    {
      name: "croche-cart-storage",
    }
  )
);
