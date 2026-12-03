import mammoth from "mammoth";
import fs from "fs";
import path from "path";

async function extractCatalogue() {
  console.log("📄 Extraction du catalogue EPI HSE Bridge 2026...\n");

  const cataloguePath = path.join(process.cwd(), "Catalogue_EPI_HSE_Bridge_2026.docx");

  if (!fs.existsSync(cataloguePath)) {
    console.error("❌ Fichier catalogue introuvable:", cataloguePath);
    process.exit(1);
  }

  try {
    // Extract text from DOCX
    const result = await mammoth.extractRawText({ path: cataloguePath });
    const text = result.value;

    // Save extracted text for review
    const outputPath = path.join(process.cwd(), "catalogue-extracted.txt");
    fs.writeFileSync(outputPath, text, "utf-8");

    console.log("✅ Contenu extrait et sauvegardé dans:", outputPath);
    console.log("📏 Taille du texte:", text.length, "caractères");
    console.log("\n📋 Aperçu (500 premiers caractères):");
    console.log("─".repeat(60));
    console.log(text.substring(0, 500));
    console.log("─".repeat(60));

    // Try to detect categories and products structure
    console.log("\n🔍 Analyse de la structure...");

    const lines = text.split("\n").filter(line => line.trim().length > 0);
    console.log("   Lignes non vides:", lines.length);

    // Look for common patterns
    const categories = lines.filter(line =>
      line.includes("CATÉGORIE") ||
      line.includes("CATEGORY") ||
      line.match(/^\d+\.\s+[A-Z]/)
    );

    console.log("   Catégories potentielles:", categories.length);
    if (categories.length > 0) {
      console.log("\n📂 Catégories détectées:");
      categories.slice(0, 10).forEach(cat => console.log("   -", cat.substring(0, 80)));
    }

    console.log("\n💡 Vérifie le fichier catalogue-extracted.txt pour voir le contenu complet");
    console.log("💡 Je vais maintenant créer un seed structuré basé sur ce contenu");

  } catch (error) {
    console.error("❌ Erreur lors de l'extraction:", error);
    throw error;
  }
}

extractCatalogue();
