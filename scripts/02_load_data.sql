-- 02_load_data.sql
-- Pemuatan seluruh dataset mentah CSV dari folder dataset/ ke skema raw

TRUNCATE TABLE raw.categories;
INSERT INTO raw.categories
SELECT CategoryID, CategoryName
FROM read_csv_auto('dataset/categories.csv', header=true);

TRUNCATE TABLE raw.countries;
INSERT INTO raw.countries
SELECT CountryID, CountryName, CountryCode
FROM read_csv_auto('dataset/countries.csv', header=true);

TRUNCATE TABLE raw.cities;
INSERT INTO raw.cities
SELECT CityID, CityName, CAST(Zipcode AS VARCHAR), CountryID
FROM read_csv_auto('dataset/cities.csv', header=true);

TRUNCATE TABLE raw.customers;
INSERT INTO raw.customers
SELECT CustomerID, FirstName, MiddleInitial, LastName, CityID, Address
FROM read_csv_auto('dataset/customers.csv', header=true);

TRUNCATE TABLE raw.employees;
INSERT INTO raw.employees
SELECT EmployeeID, FirstName, MiddleInitial, LastName, BirthDate, Gender, CityID, HireDate
FROM read_csv_auto('dataset/employees.csv', header=true);

TRUNCATE TABLE raw.products;
INSERT INTO raw.products
SELECT ProductID, ProductName, Price, CategoryID, Class, ModifyDate, Resistant, IsAllergic, VitalityDays
FROM read_csv_auto('dataset/products.csv', header=true);

TRUNCATE TABLE raw.sales;
INSERT INTO raw.sales
SELECT SalesID, SalesPersonID, CustomerID, ProductID, Quantity, Discount, TotalPrice, SalesDate, TransactionNumber
FROM read_csv_auto('dataset/sales.csv', header=true);
