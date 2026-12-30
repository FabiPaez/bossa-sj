"use client";

import { CustomerForm } from "./customer-form";
import { addressSchema } from "@/features/customer/validation";
import type { CustomerAddress } from "@/features/customer/types";

export function AddressForm({ address, onSave }: { address: CustomerAddress; onSave: (address: CustomerAddress) => Promise<void> }) {
  return <CustomerForm initial={address} schema={addressSchema} onSave={onSave} fields={[
    { name: "full_name", label: "Nombre completo", autoComplete: "name" },
    { name: "phone", label: "Teléfono", type: "tel", autoComplete: "tel" },
    { name: "street", label: "Calle", autoComplete: "address-line1" },
    { name: "number", label: "Número" },
    { name: "apartment", label: "Departamento", autoComplete: "address-line2" },
    { name: "city", label: "Localidad", autoComplete: "address-level2" },
    { name: "province", label: "Provincia", autoComplete: "address-level1" },
    { name: "postal_code", label: "Código postal", autoComplete: "postal-code" },
    { name: "references_text", label: "Referencias" },
    { name: "is_default", label: "Dirección predeterminada", type: "checkbox" },
  ]} />;
}
