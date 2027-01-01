import type { AuthContext } from "@/lib/auth";

export type Permission =
  | "MANAGE_CATEGORIES"
  | "MANAGE_PRODUCTS"
  | "MANAGE_STOCK"
  | "RECORD_SALES"
  | "VIEW_REPORTS"
  | "MANAGE_STAFF"
  | "MANAGE_SETTINGS";

const rolePermissions: Record<AuthContext["membership"]["role"], Permission[]> =
  {
    OWNER: [
      "MANAGE_CATEGORIES",
      "MANAGE_PRODUCTS",
      "MANAGE_STOCK",
      "RECORD_SALES",
      "VIEW_REPORTS",
      "MANAGE_STAFF",
      "MANAGE_SETTINGS",
    ],
    MANAGER: [
      "MANAGE_CATEGORIES",
      "MANAGE_PRODUCTS",
      "MANAGE_STOCK",
      "RECORD_SALES",
      "VIEW_REPORTS",
    ],
    CASHIER: ["RECORD_SALES"],
    STOREKEEPER: ["MANAGE_STOCK"],
  };

export function hasPermission(
  context: AuthContext,
  permission: Permission,
) {
  return rolePermissions[context.membership.role].includes(permission);
}
