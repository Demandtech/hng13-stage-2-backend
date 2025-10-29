import { Request, Response } from "express";
import {
  refreshCountriesService,
  getCountries,
  getCountryByName,
  deleteCountryByName,
  getCountriesStatus,
} from "../services/country.service.js";
import { fileURLToPath } from "url";
import path from "path";
import fs from "fs";

export async function handleRefreshCountry(req: Request, res: Response) {

  try {
    const result = await refreshCountriesService();
    return res.status(200).json(result);
  } catch (err: any) {
    console.error("Refresh failed:", err.message);
    return res.status(503).json({
      error: "Failed to refresh data",
      details: err.message,
    });
  }
}

export async function handleGetAllCountries(req: Request, res: Response) {
  try {
    const query = req.query as {
      region: string;
      sort: "gdp_asc" | "gdp_desc";
      currency: string;
    };

    const result = await getCountries(query);

    res.status(200).json(result);
  } catch (error) {
    console.error(error);
    return res.status(503).json({
      error: "Failed to fetchdata",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
}

export async function handleGetCountryByName(req: Request, res: Response) {
  try {
    const { name } = req.params;
    const result = await getCountryByName(name);

    return res.status(200).json(result);
  } catch (error) {
    console.error(error);
    return res.status(503).json({
      error: "Failed to fetchdata",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
}

export async function handleDeleteCountryByName(req: Request, res: Response) {
  try {
    const { name } = req.params;
    await deleteCountryByName(name);

    return res.status(203).json();
  } catch (error) {
    return res.status(503).json({
      error: "Failed to fetchdata",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
}
export async function handleGetCountriesStatus(req: Request, res: Response) {
  try {
    const result = await getCountriesStatus();
    return res.status(200).json(result);
  } catch (error) {
    return res.status(503).json({
      error: "Failed to fetchdata",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const IMAGE_PATH = path.resolve(__dirname, "../../cache/summary.png");

export async function handleSummaryImage(req: Request, res: Response) {
  try {
   
    if (!fs.existsSync(IMAGE_PATH)) {
      return res.status(404).json({ error: "Summary image not found" });
    }

    return res.sendFile(IMAGE_PATH);
  } catch (err: any) {
    console.error("Error serving image:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}