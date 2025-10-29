import axios from "axios";
import sequelize from "../config/database.js";
import Country from "../models/country.model.js";
import {
  countryCreateSchema,
  CountryCreateType,
} from "../schemas/country.schema.js";
import { z } from "zod";
import { col, fn, where } from "sequelize";
import StatusResponseException from "../exceptions/StatusResponseException.js";
import { generateSummaryImage } from "../utils/generateSummaryImage.js";


const COUNTRIES_API =
  "https://restcountries.com/v2/all?fields=name,capital,region,population,flag,currencies";
const RATES_API = "https://api.exchangerate-api.com/v4/latest/USD";
const EXTERNAL_TIMEOUT = 10000;

function extractCurrencyCode(country: any) {
  if (!Array.isArray(country.currencies) || country.currencies.length === 0)
    return null;
  return country.currencies[0]?.code ?? null;
}

async function fetchExternalData() {
  const axiosInstance = axios.create({ timeout: EXTERNAL_TIMEOUT });
  const [countriesRes, ratesRes] = await Promise.all([
    axiosInstance.get(COUNTRIES_API),
    axiosInstance.get(RATES_API),
  ]);
  return { countries: countriesRes.data, rates: ratesRes.data };
}

export async function refreshCountriesService() {
  let external;
  try {
    external = await fetchExternalData();
  } catch (err: any) {
    console.error(err);
    throw new Error("External data source unavailable: " + err.message);
  }

  const { countries, rates } = external;
  const rateMap = rates?.rates ?? {};
  const now = new Date();
  const processed: any[] = [];

  for (const c of countries) {
    const currency_code = extractCurrencyCode(c);
    const population = c.population || 0;

    let exchange_rate: number | null = null;
    let estimated_gdp: number | null = null;

    if (currency_code && rateMap[currency_code]) {
      exchange_rate = Number(rateMap[currency_code]);
      const multiplier = Math.floor(Math.random() * (2000 - 1000 + 1)) + 1000;
      estimated_gdp = population
        ? (population * multiplier) / exchange_rate
        : null;
    }

    processed.push({
      name: c.name,
      capital: c.capital || null,
      region: c.region || null,
      population,
      currency_code,
      exchange_rate,
      estimated_gdp,
      flag_url: c.flags?.png || c.flag || null,
      last_refreshed_at: now,
    });
  }

  // Save to DB
  const t = await sequelize.transaction();

  try {
    for (const p of processed) {
      // validate each before saving
      try {
        countryCreateSchema.parse(p);
      } catch (err) {
        if (err instanceof z.ZodError) {
          console.warn(`Skipping invalid country: ${p.name}`, err.issues);
          continue; // skip invalid records
        }
      }

      const existing = await Country.findOne({
        where: sequelize.where(
          sequelize.fn("lower", sequelize.col("name")),
          p.name.toLowerCase()
        ),
        transaction: t,
      });

      if (existing) {
        await existing.update(p, { transaction: t });
      } else {
        await Country.create(p, { transaction: t });
      }
    }

    await t.commit();

    generateSummaryImage()
    return {
      message: "Countries refreshed successfully",
      count: processed.length,
    };
  } catch (error) {
    await t.rollback();
    throw error;
  }
}

export async function getCountries(query: {
  region: string;
  sort: "gdp_asc" | "gdp_desc";
  currency: string;
}) {
  try {
    const { region, sort, currency } = query;
    const where: any = {};
    if (region) where.region = region;
    if (currency) where.currency_code = currency;

    let order: any = [];

    if (sort === "gdp_asc") order = [["estimated_gdp", "ASC"]];
    else if (sort === "gdp_desc") order = [["estimated_gdp", "DESC"]];

    const countries = await Country.findAll({ where, order });

    return countries;
  } catch (err: any) {
    throw new Error();
  }
}

export async function getCountryByName(name: string) {
  try {
    const country = await Country.findOne({
      where: where(fn("LOWER", col("name")), name.toLowerCase()),
    });

    return country;
  } catch (err: any) {
    throw new Error("Failed to fetch country by name");
  }
}

export async function deleteCountryByName(name: string) {
  try {
    const country = await Country.findOne({
      where: where(fn("LOWER", col("name")), name.toLowerCase()),
    });
    if (!country) throw new StatusResponseException("Country not found", 404);

    await country.destroy();
    return { message: "Country deleted successfully" };
  } catch (err: any) {
    if (err instanceof StatusResponseException) {
      throw new StatusResponseException(err.message, err.status);
    }

    throw new StatusResponseException(
      err.message || "Internal server error",
      500
    );
  }
}

export async function getCountriesStatus() {
  try {
    const total_countries = await Country.count();

    const latest = await Country.findOne({
      order: [["last_refreshed_at", "DESC"]],
      attributes: ["last_refreshed_at"],
      raw: true,
    });

    const last_refreshed_at = latest?.last_refreshed_at
      ? latest.last_refreshed_at.toISOString()
      : null;

    return {
      total_countries,
      last_refreshed_at,
    };
  } catch (err: any) {
    if (err instanceof StatusResponseException) {
      throw new StatusResponseException(err.message, err.status);
    }

    throw new StatusResponseException(
      err.message || "Internal server error",
      500
    );
  }
}