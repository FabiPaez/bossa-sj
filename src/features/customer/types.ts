export type CustomerProfile = {
  first_name: string;
  last_name: string;
  phone: string;
};

export type CustomerAddress = {
  full_name: string;
  phone: string;
  street: string;
  number: string;
  apartment: string;
  city: string;
  province: string;
  postal_code: string;
  references_text: string;
  is_default: boolean;
};

export type OrderSummary = {
  id: string;
  order_number: number;
  created_at: string;
  total: number;
  order_status: "PENDING" | "CONFIRMED" | "PREPARING" | "READY_TO_SHIP" | "SHIPPED" | "DELIVERED" | "CANCELLED";
  payment_status: "PENDING" | "PAID" | "REJECTED" | "NOT_APPLICABLE";
};
