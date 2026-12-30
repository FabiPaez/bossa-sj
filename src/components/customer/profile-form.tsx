"use client";

import { CustomerForm } from "./customer-form";
import { profileSchema } from "@/features/customer/validation";
import type { CustomerProfile } from "@/features/customer/types";

export function ProfileForm({ profile, onSave }: { profile: CustomerProfile; onSave: (profile: CustomerProfile) => Promise<void> }) {
  return <CustomerForm initial={profile} schema={profileSchema} onSave={onSave} fields={[
    { name: "first_name", label: "Nombre", autoComplete: "given-name" },
    { name: "last_name", label: "Apellido", autoComplete: "family-name" },
    { name: "phone", label: "Teléfono", type: "tel", autoComplete: "tel" },
  ]} />;
}
