import { Router } from "express";
import {
  handleGetAllCountries,
  handleRefreshCountry,
  handleGetCountryByName,
  handleDeleteCountryByName,
  handleGetCountriesStatus,
  handleSummaryImage,
} from "../controllers/country.controller.js";

const countryRoutes = Router();

countryRoutes.get("/", handleGetAllCountries);
countryRoutes.post("/refresh", handleRefreshCountry);
countryRoutes.get("/status", handleGetCountriesStatus);
countryRoutes.get("/image", handleSummaryImage);
countryRoutes.get("/:name", handleGetCountryByName);
countryRoutes.delete("/:name", handleDeleteCountryByName);

export default countryRoutes;
