import z from "zod";

export const countryCreateSchema = z.object({
  name: z.string().min(1, "Name is required"),
  population: z.number().min(0),
  currency_code: z.string().optional(),
  capital: z.string().optional(),
  region: z.string().optional(),
  flag_url: z.url().optional().or(z.literal("")),
});

export type CountryCreateType = z.infer<typeof countryCreateSchema>;
