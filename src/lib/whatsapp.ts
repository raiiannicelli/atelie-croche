import { CartItem } from "@/types";

interface BuildWhatsAppUrlParams {
  phone: string;
  items: CartItem[];
  total: number;
  customerName?: string;
  customerNote?: string;
}

export function generateOrderCode(): string {
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `#PED-${randomNum}`;
}

export function buildWhatsAppOrderUrl({
  phone,
  items,
  total,
  customerName,
  customerNote,
}: BuildWhatsAppUrlParams): string {
  const cleanPhone = phone.replace(/\D/g, "");
  const formattedPhone = cleanPhone.startsWith("55") ? cleanPhone : `55${cleanPhone}`;
  const orderCode = generateOrderCode();

  let message = `Olá, Ateliê! Gostaria de fazer a seguinte encomenda:\n\n`;
  message += `*Pedido ${orderCode}*\n`;

  items.forEach((item) => {
    const variantInfo = [];
    if (item.selectedColor) variantInfo.push(`Cor: ${item.selectedColor}`);
    if (item.selectedSize) variantInfo.push(`Tam: ${item.selectedSize}`);
    const variantStr = variantInfo.length ? ` (${variantInfo.join(" | ")})` : "";
    const deliveryTag = item.isMadeToOrder
      ? ` [Sob Encomenda - ${item.productionDays || 5}d]`
      : ` [Pronta Entrega]`;

    const subtotal = (item.price * item.quantity).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });

    message += `- ${item.quantity}x ${item.title}${variantStr} - ${subtotal}${deliveryTag}\n`;
  });

  const formattedTotal = total.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

  message += `\n*Total: ${formattedTotal}*`;

  if (customerName && customerName.trim()) {
    message += `\n*Cliente:* ${customerName.trim()}`;
  }

  if (customerNote && customerNote.trim()) {
    message += `\n*Observação:* ${customerNote.trim()}`;
  }

  message += `\n\nPoderia me confirmar a disponibilidade e o valor do frete?`;

  return `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`;
}
