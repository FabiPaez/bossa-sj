type Issue = { path: PropertyKey[]; message: string };

const fields = new Set([
  "firstName", "lastName", "email", "phone", "province", "city", "street",
  "number", "apartment", "postalCode", "references", "paymentMethod",
]);

export function checkoutFieldErrors(issues: Issue[]): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of issues) {
    const field = issue.path.length === 2 ? issue.path[1] : issue.path[0];
    if (typeof field !== "string" || !fields.has(field) || errors[field]) continue;
    errors[field] = field === "email" ? "Ingresá un email válido." :
      field === "paymentMethod" ? "Elegí un medio de pago." : issue.message;
  }
  return errors;
}
