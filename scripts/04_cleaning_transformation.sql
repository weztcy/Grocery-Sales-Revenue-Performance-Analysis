-- 04_cleaning_transformation.sql
-- Pembersihan data dan rekayasa fitur pada skema clean
-- Prinsip: data mentah di skema raw tetap utuh; hasil bersih & tertransformasi disimpan terpisah di skema clean

-- 1. Dimensi Kategori Bersih
CREATE OR REPLACE TABLE clean.dim_categories AS
SELECT
    CategoryID AS category_id,
    TRIM(CategoryName) AS category_name
FROM raw.categories;

-- 2. Dimensi Geografi (Kota + Negara) Bersih
-- Catatan kualitas data: seluruh 96 kota berelasi dengan CountryID = 32 (United States);
-- CountryCode di tabel sumber untuk CountryID = 32 tercatat 'AR' (inkonsistensi kode ISO sumber, dipertahankan sebagai raw_country_code dan ditandai).
CREATE OR REPLACE TABLE clean.dim_geography AS
SELECT
    ci.CityID AS city_id,
    TRIM(ci.CityName) AS city_name,
    TRIM(ci.Zipcode) AS zipcode,
    co.CountryID AS country_id,
    TRIM(co.CountryName) AS country_name,
    TRIM(co.CountryCode) AS raw_country_code,
    CASE WHEN co.CountryID = 32 AND TRIM(co.CountryCode) <> 'US' THEN 'US' ELSE TRIM(co.CountryCode) END AS standardized_country_code
FROM raw.cities ci
INNER JOIN raw.countries co ON ci.CountryID = co.CountryID;

-- 3. Dimensi Karyawan Bersih dengan Umur & Masa Kerja pada Cutoff 2018-05-09
CREATE OR REPLACE TABLE clean.dim_employees AS
SELECT
    e.EmployeeID AS employee_id,
    TRIM(e.FirstName) || ' ' || TRIM(e.MiddleInitial) || '. ' || TRIM(e.LastName) AS employee_name,
    TRIM(e.Gender) AS gender,
    e.BirthDate AS birth_date,
    e.HireDate AS hire_date,
    e.CityID AS city_id,
    g.city_name,
    ROUND(DATE_DIFF('day', CAST(e.BirthDate AS DATE), DATE '2018-05-09') / 365.25, 1) AS age_years,
    ROUND(DATE_DIFF('day', CAST(e.HireDate AS DATE), DATE '2018-05-09') / 365.25, 1) AS tenure_years
FROM raw.employees e
LEFT JOIN clean.dim_geography g ON e.CityID = g.city_id;

-- 4. Dimensi Produk Bersih dengan Price Tier dan Status Perishability
CREATE OR REPLACE TABLE clean.dim_products AS
SELECT
    p.ProductID AS product_id,
    TRIM(p.ProductName) AS product_name,
    ROUND(p.Price, 4) AS unit_price,
    p.CategoryID AS category_id,
    c.category_name,
    TRIM(p.Class) AS product_class,
    p.ModifyDate AS modify_date,
    NULLIF(TRIM(p.Resistant), 'Unknown') AS resistant_clean,
    TRIM(p.Resistant) AS resistant_raw,
    NULLIF(TRIM(p.IsAllergic), 'Unknown') AS is_allergic_clean,
    TRIM(p.IsAllergic) AS is_allergic_raw,
    CAST(p.VitalityDays AS INTEGER) AS vitality_days,
    CASE WHEN p.VitalityDays > 0 THEN TRUE ELSE FALSE END AS is_perishable,
    CASE
        WHEN p.Price < 25 THEN 'Budget (< $25)'
        WHEN p.Price < 50 THEN 'Mid-Low ($25-$49.99)'
        WHEN p.Price < 75 THEN 'Mid-High ($50-$74.99)'
        ELSE 'Premium (>= $75)'
    END AS price_tier
FROM raw.products p
INNER JOIN clean.dim_categories c ON p.CategoryID = c.category_id;

-- 5. Dimensi Pelanggan Bersih
CREATE OR REPLACE TABLE clean.dim_customers AS
SELECT
    cu.CustomerID AS customer_id,
    TRIM(cu.FirstName) || ' ' || TRIM(cu.MiddleInitial) || '. ' || TRIM(cu.LastName) AS customer_name,
    cu.CityID AS city_id,
    g.city_name,
    g.zipcode,
    TRIM(cu.Address) AS address
FROM raw.customers cu
LEFT JOIN clean.dim_geography g ON cu.CityID = g.city_id;

-- 6. Fakta Penjualan Bersih & Tertransformasi
-- TotalPrice sumber bernilai 0.0 pada seluruh 6.758.125 baris sehingga direkonstruksi dari Quantity * unit_price * (1 - Discount).
-- SalesDate NULL (67.526 baris) dipertahankan untuk total keseluruhan dengan penanda has_valid_date = FALSE.
CREATE OR REPLACE TABLE clean.fact_sales AS
SELECT
    s.SalesID AS sales_id,
    s.TransactionNumber AS transaction_number,
    s.SalesPersonID AS employee_id,
    s.CustomerID AS customer_id,
    s.ProductID AS product_id,
    p.category_id,
    cu.city_id AS customer_city_id,
    s.Quantity AS quantity,
    p.unit_price,
    s.Discount AS discount_rate,
    CASE
        WHEN s.Discount = 0 THEN 'No Discount (0%)'
        WHEN s.Discount = 0.1 THEN 'Discount 10%'
        WHEN s.Discount = 0.2 THEN 'Discount 20%'
        ELSE 'Other'
    END AS discount_tier,
    ROUND(s.Quantity * p.unit_price, 2) AS gross_revenue,
    ROUND(s.Quantity * p.unit_price * s.Discount, 2) AS discount_amount,
    ROUND(s.Quantity * p.unit_price * (1.0 - s.Discount), 2) AS net_revenue,
    s.SalesDate AS sales_timestamp,
    CAST(s.SalesDate AS DATE) AS sales_date,
    STRFTIME(s.SalesDate, '%Y-%m') AS sales_year_month,
    EXTRACT(MONTH FROM s.SalesDate) AS sales_month,
    EXTRACT(ISODOW FROM s.SalesDate) AS day_of_week_num,
    STRFTIME(s.SalesDate, '%A') AS day_of_week_name,
    EXTRACT(HOUR FROM s.SalesDate) AS sales_hour,
    (s.SalesDate IS NOT NULL) AS has_valid_date
FROM raw.sales s
INNER JOIN clean.dim_products p ON s.ProductID = p.product_id
INNER JOIN clean.dim_customers cu ON s.CustomerID = cu.customer_id;

-- 7. Ekspor turunan bersih ringkas ke folder dataset/
COPY clean.dim_products TO 'dataset/clean_products.csv' (HEADER, DELIMITER ',');
COPY clean.dim_employees TO 'dataset/clean_employees.csv' (HEADER, DELIMITER ',');
COPY clean.dim_geography TO 'dataset/clean_geography.csv' (HEADER, DELIMITER ',');

-- 8. Rekonsiliasi Before vs After
SELECT
    (SELECT COUNT(*) FROM raw.sales) AS raw_sales_rows,
    (SELECT COUNT(*) FROM clean.fact_sales) AS clean_sales_rows,
    (SELECT COUNT(*) FROM clean.fact_sales WHERE has_valid_date) AS dated_sales_rows,
    (SELECT COUNT(*) FROM clean.fact_sales WHERE NOT has_valid_date) AS undated_sales_rows,
    (SELECT ROUND(SUM(gross_revenue), 2) FROM clean.fact_sales) AS total_gross_revenue,
    (SELECT ROUND(SUM(discount_amount), 2) FROM clean.fact_sales) AS total_discount_amount,
    (SELECT ROUND(SUM(net_revenue), 2) FROM clean.fact_sales) AS total_net_revenue,
    (SELECT SUM(quantity) FROM clean.fact_sales) AS total_units_sold;
