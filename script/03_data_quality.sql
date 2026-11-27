-- 03_data_quality.sql
-- Audit kualitas data menyeluruh: row count, null rate, duplikasi, integritas referensial, validitas domain, outlier

-- 1. Row counts per tabel
SELECT 'categories' AS table_name, COUNT(*) AS row_count FROM raw.categories
UNION ALL SELECT 'countries', COUNT(*) FROM raw.countries
UNION ALL SELECT 'cities', COUNT(*) FROM raw.cities
UNION ALL SELECT 'customers', COUNT(*) FROM raw.customers
UNION ALL SELECT 'employees', COUNT(*) FROM raw.employees
UNION ALL SELECT 'products', COUNT(*) FROM raw.products
UNION ALL SELECT 'sales', COUNT(*) FROM raw.sales;

-- 2. Missing values pada sales
SELECT
    COUNT(*) AS total_rows,
    COUNT(*) FILTER (WHERE SalesID IS NULL) AS null_sales_id,
    COUNT(*) FILTER (WHERE SalesPersonID IS NULL) AS null_sales_person_id,
    COUNT(*) FILTER (WHERE CustomerID IS NULL) AS null_customer_id,
    COUNT(*) FILTER (WHERE ProductID IS NULL) AS null_product_id,
    COUNT(*) FILTER (WHERE Quantity IS NULL) AS null_quantity,
    COUNT(*) FILTER (WHERE Discount IS NULL) AS null_discount,
    COUNT(*) FILTER (WHERE TotalPrice IS NULL) AS null_total_price,
    COUNT(*) FILTER (WHERE SalesDate IS NULL) AS null_sales_date,
    COUNT(*) FILTER (WHERE TransactionNumber IS NULL OR TRIM(TransactionNumber) = '') AS null_txn_num
FROM raw.sales;

-- 3. Missing values pada tabel dimensi
SELECT 'categories' AS tbl, COUNT(*) AS total,
    COUNT(*) FILTER (WHERE CategoryID IS NULL OR CategoryName IS NULL OR TRIM(CategoryName) = '') AS invalid_or_null
FROM raw.categories
UNION ALL
SELECT 'countries', COUNT(*),
    COUNT(*) FILTER (WHERE CountryID IS NULL OR CountryName IS NULL OR CountryCode IS NULL)
FROM raw.countries
UNION ALL
SELECT 'cities', COUNT(*),
    COUNT(*) FILTER (WHERE CityID IS NULL OR CityName IS NULL OR Zipcode IS NULL OR CountryID IS NULL)
FROM raw.cities
UNION ALL
SELECT 'customers', COUNT(*),
    COUNT(*) FILTER (WHERE CustomerID IS NULL OR FirstName IS NULL OR LastName IS NULL OR CityID IS NULL OR Address IS NULL)
FROM raw.customers
UNION ALL
SELECT 'employees', COUNT(*),
    COUNT(*) FILTER (WHERE EmployeeID IS NULL OR FirstName IS NULL OR LastName IS NULL OR BirthDate IS NULL OR Gender IS NULL OR CityID IS NULL OR HireDate IS NULL)
FROM raw.employees
UNION ALL
SELECT 'products', COUNT(*),
    COUNT(*) FILTER (WHERE ProductID IS NULL OR ProductName IS NULL OR Price IS NULL OR CategoryID IS NULL OR Class IS NULL OR ModifyDate IS NULL OR Resistant IS NULL OR IsAllergic IS NULL OR VitalityDays IS NULL)
FROM raw.products;

-- 4. Cek duplikasi primary key dan TransactionNumber
SELECT
    (SELECT COUNT(*) - COUNT(DISTINCT CategoryID) FROM raw.categories) AS dup_category_id,
    (SELECT COUNT(*) - COUNT(DISTINCT CountryID) FROM raw.countries) AS dup_country_id,
    (SELECT COUNT(*) - COUNT(DISTINCT CityID) FROM raw.cities) AS dup_city_id,
    (SELECT COUNT(*) - COUNT(DISTINCT CustomerID) FROM raw.customers) AS dup_customer_id,
    (SELECT COUNT(*) - COUNT(DISTINCT EmployeeID) FROM raw.employees) AS dup_employee_id,
    (SELECT COUNT(*) - COUNT(DISTINCT ProductID) FROM raw.products) AS dup_product_id,
    (SELECT COUNT(*) - COUNT(DISTINCT SalesID) FROM raw.sales) AS dup_sales_id,
    (SELECT COUNT(*) - COUNT(DISTINCT TransactionNumber) FROM raw.sales) AS dup_txn_number;

-- 5. Integritas referensial
SELECT
    (SELECT COUNT(*) FROM raw.cities c LEFT JOIN raw.countries co ON c.CountryID = co.CountryID WHERE co.CountryID IS NULL) AS orphan_city_country,
    (SELECT COUNT(*) FROM raw.customers cu LEFT JOIN raw.cities ci ON cu.CityID = ci.CityID WHERE ci.CityID IS NULL) AS orphan_cust_city,
    (SELECT COUNT(*) FROM raw.employees e LEFT JOIN raw.cities ci ON e.CityID = ci.CityID WHERE ci.CityID IS NULL) AS orphan_emp_city,
    (SELECT COUNT(*) FROM raw.products p LEFT JOIN raw.categories ca ON p.CategoryID = ca.CategoryID WHERE ca.CategoryID IS NULL) AS orphan_prod_cat,
    (SELECT COUNT(*) FROM raw.sales s LEFT JOIN raw.employees e ON s.SalesPersonID = e.EmployeeID WHERE e.EmployeeID IS NULL) AS orphan_sales_emp,
    (SELECT COUNT(*) FROM raw.sales s LEFT JOIN raw.customers cu ON s.CustomerID = cu.CustomerID WHERE cu.CustomerID IS NULL) AS orphan_sales_cust,
    (SELECT COUNT(*) FROM raw.sales s LEFT JOIN raw.products p ON s.ProductID = p.ProductID WHERE p.ProductID IS NULL) AS orphan_sales_prod;

-- 6. Validitas nilai numerik dan domain
SELECT
    MIN(Quantity) AS min_qty, MAX(Quantity) AS max_qty, AVG(Quantity) AS avg_qty,
    QUANTILE_CONT(Quantity, 0.5) AS med_qty, QUANTILE_CONT(Quantity, 0.99) AS p99_qty,
    COUNT(*) FILTER (WHERE Quantity <= 0) AS non_positive_qty,
    MIN(Discount) AS min_disc, MAX(Discount) AS max_disc,
    COUNT(*) FILTER (WHERE Discount < 0 OR Discount > 1) AS invalid_disc,
    MIN(TotalPrice) AS min_tp, MAX(TotalPrice) AS max_tp,
    COUNT(*) FILTER (WHERE TotalPrice = 0) AS zero_tp,
    MIN(SalesDate) AS min_date, MAX(SalesDate) AS max_date
FROM raw.sales;

-- 7. Cek domain diskon, produk, kota-negara, karyawan
SELECT Discount, COUNT(*) AS cnt FROM raw.sales GROUP BY Discount ORDER BY Discount;
SELECT Class, COUNT(*) AS cnt FROM raw.products GROUP BY Class ORDER BY cnt DESC;
SELECT Resistant, COUNT(*) AS cnt FROM raw.products GROUP BY Resistant ORDER BY cnt DESC;
SELECT IsAllergic, COUNT(*) AS cnt FROM raw.products GROUP BY IsAllergic ORDER BY cnt DESC;
SELECT MIN(Price) AS min_price, MAX(Price) AS max_price, AVG(Price) AS avg_price,
       COUNT(*) FILTER (WHERE Price <= 0) AS non_positive_price,
       MIN(VitalityDays) AS min_vit, MAX(VitalityDays) AS max_vit,
       COUNT(*) FILTER (WHERE VitalityDays < 0) AS neg_vit
FROM raw.products;

-- 8. Cek cakupan negara dan kota aktif
SELECT co.CountryID, co.CountryName, co.CountryCode, COUNT(ci.CityID) AS city_count
FROM raw.countries co
LEFT JOIN raw.cities ci ON co.CountryID = ci.CountryID
GROUP BY co.CountryID, co.CountryName, co.CountryCode
HAVING COUNT(ci.CityID) > 0
ORDER BY city_count DESC;
