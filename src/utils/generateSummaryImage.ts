import { createCanvas } from "canvas";
import fs from "fs";
import path from "path";
import Country from "../models/country.model.js";

export async function generateSummaryImage() {
  const canvas = createCanvas(800, 600);
  const ctx = canvas.getContext("2d");

  const countries = await Country.findAll({
    order: [["estimated_gdp", "DESC"]],
    limit: 5,
  });
  const totalCount = await Country.count();
  const timestamp = new Date().toISOString();

  // background
  ctx.fillStyle = "#0d1117";
  ctx.fillRect(0, 0, 800, 600);

  // header
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 28px Arial";
  ctx.fillText("Country Summary", 40, 60);

  ctx.font = "20px Arial";
  ctx.fillText(`Total Countries: ${totalCount}`, 40, 120);
  ctx.fillText(`Last Refresh: ${timestamp}`, 40, 160);

  ctx.fillText("Top 5 Countries by Estimated GDP:", 40, 220);
  ctx.font = "18px Arial";
  countries.forEach((c, i) => {
    ctx.fillText(
      `${i + 1}. ${c.name} - ${c.estimated_gdp?.toFixed(2)}`,
      60,
      260 + i * 30
    );
  });

  // save file
  const outDir = path.resolve("cache");
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir);
  const outPath = path.join(outDir, "summary.png");
  const buffer = canvas.toBuffer("image/png");
  fs.writeFileSync(outPath, buffer);

  console.log(`Summary image generated at: ${outPath}`);
}
