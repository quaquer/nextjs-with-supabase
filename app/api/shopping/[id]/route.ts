import {
  deleteShoppingItem,
  renameShoppingItem,
} from "@/app/modules/shopping/service";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const item = await renameShoppingItem(id, {
      name: body.name === undefined ? undefined : String(body.name),
      category: body.category === undefined ? undefined : String(body.category),
    });

    if (!item) {
      return Response.json({ message: "Producto no encontrado." }, { status: 404 });
    }

    return Response.json({ item });
  } catch (error) {
    return Response.json(
      { message: error instanceof Error ? error.message : "No se pudo actualizar el producto." },
      { status: 400 },
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const deleted = await deleteShoppingItem(id);

  if (!deleted) {
    return Response.json({ message: "Producto no encontrado." }, { status: 404 });
  }

  return new Response(null, { status: 204 });
}
