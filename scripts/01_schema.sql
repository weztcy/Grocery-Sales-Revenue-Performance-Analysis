-- 01_schema.sql
-- Skema tabel sumber (raw layer) dan tabel hasil pembersihan/transformasi
-- Database target: DuckDB (kompatibel sintaks PostgreSQL)

CREATE SCHEMA IF NOT EXISTS raw;
CREATE SCHEMA IF NOT EXISTS clean;
CREATE SCHEMA IF NOT EXISTS analytics;

CREATE OR REPLACE TABLE raw.categories (
    CategoryID BIGINT,
    CategoryName VARCHAR
);

CREATE OR REPLACE TABLE raw.countries (
    CountryID BIGINT,
    CountryName VARCHAR,
    CountryCode VARCHAR
);

CREATE OR REPLACE TABLE raw.cities (
    CityID BIGINT,
    CityName VARCHAR,
    Zipcode VARCHAR,
    CountryID BIGINT
);

CREATE OR REPLACE TABLE raw.customers (
    CustomerID BIGINT,
    FirstName VARCHAR,
    MiddleInitial VARCHAR,
    LastName VARCHAR,
    CityID BIGINT,
    Address VARCHAR
);

CREATE OR REPLACE TABLE raw.employees (
    EmployeeID BIGINT,
    FirstName VARCHAR,
    MiddleInitial VARCHAR,
    LastName VARCHAR,
    BirthDate TIMESTAMP,
    Gender VARCHAR,
    CityID BIGINT,
    HireDate TIMESTAMP
);

CREATE OR REPLACE TABLE raw.products (
    ProductID BIGINT,
    ProductName VARCHAR,
    Price DOUBLE,
    CategoryID BIGINT,
    Class VARCHAR,
    ModifyDate TIMESTAMP,
    Resistant VARCHAR,
    IsAllergic VARCHAR,
    VitalityDays DOUBLE
);

CREATE OR REPLACE TABLE raw.sales (
    SalesID BIGINT,
    SalesPersonID BIGINT,
    CustomerID BIGINT,
    ProductID BIGINT,
    Quantity BIGINT,
    Discount DOUBLE,
    TotalPrice DOUBLE,
    SalesDate TIMESTAMP,
    TransactionNumber VARCHAR
);
