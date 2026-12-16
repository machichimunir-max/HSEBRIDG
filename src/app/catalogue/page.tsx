import fs from "fs";
import path from "path";
import { CataloguePageClient } from "./CataloguePageClient";

export default async function CataloguePage() {
  let items = [];
  try {
    const filePath = path.join(process.cwd(), "DOCS/catalogue/catalogue.json");
    if (fs.existsSync(filePath)) {
      const fileContent = fs.readFileSync(filePath, "utf8");
      items = JSON.parse(fileContent);
    }
  } catch (error) {
    console.error("Error reading catalogue data:", error);
  }

  return <CataloguePageClient items={items} />;
}
