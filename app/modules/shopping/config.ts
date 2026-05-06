export const shoppingCategories = [
  "Verdulería",
  "Carnicería",
  "Lácteos",
  "Almacén",
  "Limpieza",
  "Otros",
] as const;

export const shoppingQuickItems = [
  { name: "Leche", category: "Lácteos" },
  { name: "Huevos", category: "Almacén" },
  { name: "Pan", category: "Almacén" },
  { name: "Tomate", category: "Verdulería" },
  { name: "Arroz", category: "Almacén" },
  { name: "Café", category: "Almacén" },
] as const;

export type ShoppingCategory = (typeof shoppingCategories)[number];

export type ShoppingItem = {
  id: string;
  name: string;
  category: ShoppingCategory;
  createdAt: string;
};
