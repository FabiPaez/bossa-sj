import type { OrderSummary } from "./types";

export const orderLabels: Record<OrderSummary["order_status"], string> = {
  PENDING: "Pendiente",
  CONFIRMED: "Confirmado",
  PREPARING: "En preparación",
  READY_TO_SHIP: "Listo para enviar",
  SHIPPED: "Enviado",
  DELIVERED: "Entregado",
  CANCELLED: "Cancelado",
};

export const paymentLabels: Record<OrderSummary["payment_status"], string> = {
  PENDING: "Pendiente",
  PAID: "Pagado",
  REJECTED: "Rechazado",
  NOT_APPLICABLE: "No corresponde",
};
