import { promises as fs } from "fs";
import path from "path";

export async function GET() {
  const templatePath = path.join(
    process.cwd(),
    "app/modules/shopping/templates/shopping.html",
  );
  const html = await fs.readFile(templatePath, "utf-8");

  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
    },
  });
}
