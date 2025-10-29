import { DataTypes, Model, Optional } from "sequelize";
import sequelize from "../config/database.js";

interface CountryAttributes {
  id: number;
  name: string;
  capital?: string;
  region?: string;
  population: number;
  currency_code?: string;
  exchange_rate?: number;
  estimated_gdp?: number;
  flag_url?: string;
  last_refreshed_at?: Date;
}

type CountryCreationAttributes = Optional<CountryAttributes, "id">;

class Country extends Model<CountryAttributes, CountryCreationAttributes> {}

interface Country extends CountryAttributes {}

Country.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    capital: DataTypes.STRING,
    region: DataTypes.STRING,
    population: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
    currency_code: DataTypes.STRING(10),
    exchange_rate: DataTypes.DOUBLE,
    estimated_gdp: DataTypes.DOUBLE,
    flag_url: DataTypes.TEXT,
    last_refreshed_at: DataTypes.DATE,
  },
  {
    sequelize,
    tableName: "countries",
    timestamps: false,
  }
);

export default Country;
