import {
  addShoppingItem,
  getShoppingMetadata,
  listShoppingItems,
} from "@/app/modules/shopping/service";

export async function GET() {
  const [items, metadata] = await Promise.all([
    listShoppingItems(),
    Promise.resolve(getShoppingMetadata()),
  ]);

  return Response.json({ items, ...metadata });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const item = await addShoppingItem({
      name: String(body.name || ""),
      category: String(body.category || "Otros"),
    });

    return Response.json({ item }, { status: 201 });
  } catch (error) {
    return Response.json(
      { message: error instanceof Error ? error.message : "No se pudo agregar el producto." },
      { status: 400 },
    );
  }
}
