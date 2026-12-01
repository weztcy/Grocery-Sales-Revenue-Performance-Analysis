-- 07_views.sql
-- Analytical views & pre-aggregated summary tables di skema analytics untuk konsumsi dashboard secara cepat & konsisten

CREATE OR REPLACE VIEW analytics.v_kpi_overview AS
SELECT
    COUNT(*) AS total_transactions,
    COUNT(*) FILTER (WHERE has_valid_date) AS dated_transactions,
    COUNT(*) FILTER (WHERE NOT has_valid_date) AS undated_transactions,
    COUNT(DISTINCT customer_id) AS active_customers,
    COUNT(DISTINCT product_id) AS active_products,
    COUNT(DISTINCT employee_id) AS active_employees,
    COUNT(DISTINCT customer_city_id) AS active_cities,
    SUM(quantity) AS total_units_sold,
    ROUND(SUM(gross_revenue), 2) AS total_gross_revenue,
    ROUND(SUM(discount_amount), 2) AS total_discount_cost,
    ROUND(SUM(net_revenue), 2) AS total_net_revenue,
    ROUND(100.0 * SUM(discount_amount) / NULLIF(SUM(gross_revenue), 0), 2) AS effective_discount_pct,
    ROUND(AVG(net_revenue), 2) AS avg_order_value,
    ROUND(AVG(quantity), 2) AS avg_units_per_txn
FROM clean.fact_sales;

-- Tabel agregasi harian berdimensi lengkap (tanggal, kategori, diskon) untuk grafik tren harian super cepat
CREATE OR REPLACE TABLE analytics.agg_daily_trend AS
SELECT
    f.sales_date,
    f.sales_year_month,
    p.category_name,
    f.discount_tier,
    COUNT(*) AS txn_count,
    SUM(f.quantity) AS total_units,
    ROUND(SUM(f.gross_revenue), 2) AS gross_revenue,
    ROUND(SUM(f.discount_amount), 2) AS discount_amount,
    ROUND(SUM(f.net_revenue), 2) AS net_revenue
FROM clean.fact_sales f
INNER JOIN clean.dim_products p ON f.product_id = p.product_id
WHERE f.has_valid_date
GROUP BY 1, 2, 3, 4;

-- Tabel agregasi multi-dimensi (bulan, kategori, price_tier, discount_tier, employee) untuk slicing KPI & chart interaktif (< 50 ms)
CREATE OR REPLACE TABLE analytics.agg_dashboard_slice AS
SELECT
    COALESCE(f.sales_year_month, 'Undated') AS sales_year_month,
    f.has_valid_date,
    f.category_id,
    p.category_name,
    p.product_class,
    p.price_tier,
    f.discount_tier,
    f.discount_rate,
    f.employee_id,
    COUNT(*) AS txn_count,
    SUM(f.quantity) AS total_units,
    ROUND(SUM(f.gross_revenue), 2) AS gross_revenue,
    ROUND(SUM(f.discount_amount), 2) AS discount_amount,
    ROUND(SUM(f.net_revenue), 2) AS net_revenue
FROM clean.fact_sales f
INNER JOIN clean.dim_products p ON f.product_id = p.product_id
GROUP BY 1, 2, 3, 4, 5, 6, 7, 8, 9;

CREATE OR REPLACE VIEW analytics.v_monthly_performance AS
SELECT
    sales_year_month,
    COUNT(DISTINCT sales_date) AS active_days,
    COUNT(*) AS txn_count,
    SUM(quantity) AS total_units,
    ROUND(SUM(gross_revenue), 2) AS gross_revenue,
    ROUND(SUM(discount_amount), 2) AS discount_amount,
    ROUND(SUM(net_revenue), 2) AS net_revenue,
    ROUND(SUM(net_revenue) / NULLIF(COUNT(DISTINCT sales_date), 0), 2) AS daily_avg_net_revenue,
    ROUND(AVG(net_revenue), 2) AS avg_order_value
FROM clean.fact_sales
WHERE has_valid_date
GROUP BY sales_year_month
ORDER BY sales_year_month;

CREATE OR REPLACE VIEW analytics.v_category_performance AS
SELECT
    p.category_id,
    p.category_name,
    COUNT(DISTINCT p.product_id) AS sku_count,
    COUNT(*) AS txn_count,
    SUM(f.quantity) AS total_units,
    ROUND(SUM(f.gross_revenue), 2) AS gross_revenue,
    ROUND(SUM(f.discount_amount), 2) AS discount_amount,
    ROUND(SUM(f.net_revenue), 2) AS net_revenue,
    ROUND(100.0 * SUM(f.net_revenue) / SUM(SUM(f.net_revenue)) OVER (), 2) AS revenue_share_pct,
    ROUND(AVG(f.net_revenue), 2) AS avg_order_value
FROM clean.fact_sales f
INNER JOIN clean.dim_products p ON f.product_id = p.product_id
GROUP BY p.category_id, p.category_name
ORDER BY net_revenue DESC;

CREATE OR REPLACE VIEW analytics.v_employee_performance AS
SELECT
    e.employee_id,
    e.employee_name,
    e.gender,
    e.city_name AS base_city,
    e.tenure_years,
    COUNT(*) AS txn_count,
    COUNT(DISTINCT f.customer_id) AS unique_customers,
    SUM(f.quantity) AS total_units,
    ROUND(SUM(f.net_revenue), 2) AS net_revenue,
    ROUND(AVG(f.net_revenue), 2) AS avg_order_value,
    ROUND(100.0 * SUM(f.discount_amount) / NULLIF(SUM(f.gross_revenue), 0), 2) AS effective_discount_pct
FROM clean.fact_sales f
INNER JOIN clean.dim_employees e ON f.employee_id = e.employee_id
GROUP BY 1, 2, 3, 4, 5
ORDER BY net_revenue DESC;

CREATE OR REPLACE VIEW analytics.v_city_performance AS
SELECT
    g.city_id,
    g.city_name,
    g.zipcode,
    COUNT(DISTINCT f.customer_id) AS active_customers,
    COUNT(*) AS txn_count,
    SUM(f.quantity) AS total_units,
    ROUND(SUM(f.net_revenue), 2) AS net_revenue,
    ROUND(AVG(f.net_revenue), 2) AS avg_order_value
FROM clean.fact_sales f
INNER JOIN clean.dim_geography g ON f.customer_city_id = g.city_id
GROUP BY 1, 2, 3
ORDER BY net_revenue DESC;

CREATE OR REPLACE TABLE analytics.agg_product_performance AS
SELECT
    p.product_id,
    p.product_name,
    p.category_id,
    p.category_name,
    p.product_class,
    p.price_tier,
    ROUND(p.unit_price, 2) AS unit_price,
    p.is_perishable,
    p.vitality_days,
    COUNT(*) AS txn_count,
    SUM(f.quantity) AS total_units,
    ROUND(SUM(f.gross_revenue), 2) AS gross_revenue,
    ROUND(SUM(f.discount_amount), 2) AS discount_amount,
    ROUND(SUM(f.net_revenue), 2) AS net_revenue,
    ROUND(AVG(f.net_revenue), 2) AS avg_order_value
FROM clean.fact_sales f
INNER JOIN clean.dim_products p ON f.product_id = p.product_id
GROUP BY 1, 2, 3, 4, 5, 6, 7, 8, 9;

CREATE OR REPLACE TABLE analytics.agg_customer_segments AS
WITH cust_agg AS (
    SELECT
        f.customer_id,
        c.city_id,
        c.city_name,
        COUNT(*) AS txn_count,
        SUM(f.quantity) AS total_units,
        ROUND(SUM(f.net_revenue), 2) AS total_net_revenue,
        ROUND(AVG(f.net_revenue), 2) AS avg_order_value,
        ROUND(100.0 * SUM(f.discount_amount) / NULLIF(SUM(f.gross_revenue), 0), 2) AS disc_utilization_pct
    FROM clean.fact_sales f
    INNER JOIN clean.dim_customers c ON f.customer_id = c.customer_id
    GROUP BY 1, 2, 3
),
cust_q AS (
    SELECT *, NTILE(4) OVER (ORDER BY total_net_revenue DESC) AS spend_quartile
    FROM cust_agg
)
SELECT
    spend_quartile,
    CASE spend_quartile
        WHEN 1 THEN 'Q1 - Top Spenders (Top 25%)'
        WHEN 2 THEN 'Q2 - Upper-Mid (25%-50%)'
        WHEN 3 THEN 'Q3 - Lower-Mid (50%-75%)'
        WHEN 4 THEN 'Q4 - Low Spenders (Bottom 25%)'
    END AS customer_segment,
    COUNT(*) AS customer_count,
    ROUND(AVG(txn_count), 1) AS avg_txns,
    ROUND(AVG(total_units), 1) AS avg_units,
    ROUND(AVG(total_net_revenue), 2) AS avg_spend,
    ROUND(SUM(total_net_revenue), 2) AS segment_net_revenue,
    ROUND(100.0 * SUM(total_net_revenue) / SUM(SUM(total_net_revenue)) OVER (), 2) AS revenue_share_pct,
    ROUND(AVG(avg_order_value), 2) AS avg_order_value,
    ROUND(AVG(disc_utilization_pct), 2) AS avg_disc_pct
FROM cust_q
GROUP BY spend_quartile
ORDER BY spend_quartile;
