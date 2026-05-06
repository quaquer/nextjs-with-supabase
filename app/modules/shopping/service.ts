import { promises as fs } from "fs";
import path from "path";
import {
  shoppingCategories,
  shoppingQuickItems,
  type ShoppingCategory,
  type ShoppingItem,
} from "./config";

type ShoppingStore = {
  items: ShoppingItem[];
};

const dataFilePath = path.join(process.cwd(), "app/modules/shopping/data.json");

async function readStore(): Promise<ShoppingStore> {
  try {
    const file = await fs.readFile(dataFilePath, "utf-8");
    const parsed = JSON.parse(file) as Partial<ShoppingStore>;
    return { items: Array.isArray(parsed.items) ? parsed.items : [] };
  } catch {
    return { items: [] };
  }
}

async function writeStore(store: ShoppingStore) {
  await fs.writeFile(dataFilePath, `${JSON.stringify(store, null, 2)}\n`, "utf-8");
}

function normalizeName(name: string) {
  return name.trim().replace(/\s+/g, " ");
}

function normalizeCategory(category: string): ShoppingCategory {
  if (shoppingCategories.includes(category as ShoppingCategory)) {
    return category as ShoppingCategory;
  }

  return "Otros";
}

function sortItems(items: ShoppingItem[]) {
  return [...items].sort((left, right) => {
    const categoryDiff =
      shoppingCategories.indexOf(left.category) - shoppingCategories.indexOf(right.category);

    if (categoryDiff !== 0) return categoryDiff;

    return left.createdAt.localeCompare(right.createdAt);
  });
}

export async function listShoppingItems() {
  const store = await readStore();
  return sortItems(store.items);
}

export async function addShoppingItem(input: { name: string; category: string }) {
  const name = normalizeName(input.name);

  if (!name) {
    throw new Error("El producto es obligatorio.");
  }

  const store = await readStore();
  const item: ShoppingItem = {
    id: crypto.randomUUID(),
    name,
    category: normalizeCategory(input.category),
    createdAt: new Date().toISOString(),
  };

  store.items.push(item);
  await writeStore(store);
  return item;
}

export async function deleteShoppingItem(id: string) {
  const store = await readStore();
  const nextItems = store.items.filter((item) => item.id !== id);
  const deleted = nextItems.length !== store.items.length;

  if (deleted) {
    await writeStore({ items: nextItems });
  }

  return deleted;
}

export async function renameShoppingItem(id: string, input: { name?: string; category?: string }) {
  const store = await readStore();
  const item = store.items.find((entry) => entry.id === id);

  if (!item) return null;

  if (input.name !== undefined) {
    const name = normalizeName(input.name);
    if (!name) throw new Error("El producto es obligatorio.");
    item.name = name;
  }

  if (input.category !== undefined) {
    item.category = normalizeCategory(input.category);
  }

  await writeStore(store);
  return item;
}

export async function getShoppingSummary() {
  const store = await readStore();
  const count = store.items.length;

  return {
    pending: count,
    label: count === 1 ? "1 pendiente" : `${count} pendientes`,
  };
}

export function getShoppingMetadata() {
  return {
    categories: shoppingCategories,
    quickItems: shoppingQuickItems,
    behavior: {
      doneAction: "delete",
      defaultOrder: "category_then_created_at",
    },
  };
}
