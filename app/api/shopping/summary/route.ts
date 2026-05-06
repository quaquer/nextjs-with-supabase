import { getShoppingSummary } from "@/app/modules/shopping/service";

export async function GET() {
  return Response.json(await getShoppingSummary());
}
