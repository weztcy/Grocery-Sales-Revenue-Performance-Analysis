-- 06_analysis.sql
-- Analisis mendalam untuk menjawab seluruh Business Questions pada Grocery Sales & Revenue Performance Analysis

-- 1. Executive KPI Summary (Total Keseluruhan & Perbandingan Dated vs Undated)
SELECT
    COUNT(*) AS total_transactions,
    COUNT(DISTINCT customer_id) AS active_customers,
    COUNT(DISTINCT product_id) AS active_products,
    COUNT(DISTINCT employee_id) AS active_employees,
    COUNT(DISTINCT customer_city_id) AS active_cities,
    SUM(quantity) AS total_units_sold,
    ROUND(SUM(gross_revenue), 2) AS total_gross_revenue,
    ROUND(SUM(discount_amount), 2) AS total_discount_cost,
    ROUND(SUM(net_revenue), 2) AS total_net_revenue,
    ROUND(100.0 * SUM(discount_amount) / SUM(gross_revenue), 2) AS effective_discount_pct,
    ROUND(AVG(net_revenue), 2) AS avg_order_value,
    ROUND(AVG(quantity), 2) AS avg_units_per_txn,
    ROUND(SUM(net_revenue) / COUNT(DISTINCT customer_id), 2) AS revenue_per_customer
FROM clean.fact_sales;

-- 2. Analisis Kontribusi Kategori Produk (11 Kategori)
SELECT
    p.category_id,
    p.category_name,
    COUNT(DISTINCT p.product_id) AS sku_count,
    ROUND(AVG(p.unit_price), 2) AS avg_catalog_price,
    COUNT(*) AS txn_count,
    SUM(f.quantity) AS total_units,
    ROUND(SUM(f.gross_revenue), 2) AS gross_revenue,
    ROUND(SUM(f.discount_amount), 2) AS discount_cost,
    ROUND(SUM(f.net_revenue), 2) AS net_revenue,
    ROUND(100.0 * SUM(f.net_revenue) / SUM(SUM(f.net_revenue)) OVER (), 2) AS revenue_share_pct,
    ROUND(AVG(f.net_revenue), 2) AS avg_order_value,
    ROUND(SUM(f.net_revenue) / COUNT(DISTINCT p.product_id), 2) AS revenue_per_sku
FROM clean.fact_sales f
INNER JOIN clean.dim_products p ON f.product_id = p.product_id
GROUP BY p.category_id, p.category_name
ORDER BY net_revenue DESC;

-- 3. Analisis Product Class & Price Tier
SELECT
    p.product_class,
    COUNT(DISTINCT p.product_id) AS sku_count,
    COUNT(*) AS txn_count,
    ROUND(SUM(f.net_revenue), 2) AS net_revenue,
    ROUND(100.0 * SUM(f.net_revenue) / SUM(SUM(f.net_revenue)) OVER (), 2) AS revenue_share_pct,
    ROUND(AVG(p.unit_price), 2) AS avg_unit_price,
    ROUND(AVG(f.net_revenue), 2) AS avg_order_value
FROM clean.fact_sales f
INNER JOIN clean.dim_products p ON f.product_id = p.product_id
GROUP BY p.product_class
ORDER BY net_revenue DESC;

SELECT
    p.price_tier,
    COUNT(DISTINCT p.product_id) AS sku_count,
    COUNT(*) AS txn_count,
    ROUND(SUM(f.net_revenue), 2) AS net_revenue,
    ROUND(100.0 * SUM(f.net_revenue) / SUM(SUM(f.net_revenue)) OVER (), 2) AS revenue_share_pct,
    ROUND(AVG(f.net_revenue), 2) AS avg_order_value
FROM clean.fact_sales f
INNER JOIN clean.dim_products p ON f.product_id = p.product_id
GROUP BY p.price_tier
ORDER BY net_revenue DESC;

-- 4. Top 15 & Bottom 10 Produk berdasarkan Net Revenue
SELECT
    p.product_id,
    p.product_name,
    p.category_name,
    p.product_class,
    ROUND(p.unit_price, 2) AS unit_price,
    COUNT(*) AS txn_count,
    SUM(f.quantity) AS units_sold,
    ROUND(SUM(f.net_revenue), 2) AS net_revenue
FROM clean.fact_sales f
INNER JOIN clean.dim_products p ON f.product_id = p.product_id
GROUP BY 1, 2, 3, 4, 5
ORDER BY net_revenue DESC
LIMIT 15;

SELECT
    p.product_id,
    p.product_name,
    p.category_name,
    p.product_class,
    ROUND(p.unit_price, 2) AS unit_price,
    COUNT(*) AS txn_count,
    SUM(f.quantity) AS units_sold,
    ROUND(SUM(f.net_revenue), 2) AS net_revenue
FROM clean.fact_sales f
INNER JOIN clean.dim_products p ON f.product_id = p.product_id
GROUP BY 1, 2, 3, 4, 5
ORDER BY net_revenue ASC
LIMIT 10;

-- 5. Analisis Kinerja Tenaga Penjual (23 Karyawan)
SELECT
    e.employee_id,
    e.employee_name,
    e.gender,
    e.city_name AS base_city,
    e.tenure_years,
    COUNT(*) AS txn_count,
    COUNT(DISTINCT f.customer_id) AS unique_customers,
    ROUND(SUM(f.net_revenue), 2) AS net_revenue,
    ROUND(100.0 * SUM(f.net_revenue) / SUM(SUM(f.net_revenue)) OVER (), 2) AS revenue_share_pct,
    ROUND(AVG(f.net_revenue), 2) AS avg_order_value,
    ROUND(100.0 * SUM(f.discount_amount) / SUM(f.gross_revenue), 2) AS effective_discount_pct
FROM clean.fact_sales f
INNER JOIN clean.dim_employees e ON f.employee_id = e.employee_id
GROUP BY 1, 2, 3, 4, 5
ORDER BY net_revenue DESC;

-- 6. Analisis Geografis Kota (Top 15 Kota & Konsentrasi Pareto)
WITH city_stats AS (
    SELECT
        g.city_id,
        g.city_name,
        COUNT(DISTINCT f.customer_id) AS active_customers,
        COUNT(*) AS txn_count,
        ROUND(SUM(f.net_revenue), 2) AS net_revenue,
        ROUND(AVG(f.net_revenue), 2) AS avg_order_value,
        ROUND(SUM(f.net_revenue) / COUNT(DISTINCT f.customer_id), 2) AS rev_per_customer
    FROM clean.fact_sales f
    INNER JOIN clean.dim_geography g ON f.customer_city_id = g.city_id
    GROUP BY 1, 2
),
ranked AS (
    SELECT *,
        ROW_NUMBER() OVER (ORDER BY net_revenue DESC) AS rev_rank,
        ROUND(100.0 * net_revenue / SUM(net_revenue) OVER (), 2) AS rev_share_pct,
        ROUND(100.0 * SUM(net_revenue) OVER (ORDER BY net_revenue DESC) / SUM(net_revenue) OVER (), 2) AS cum_rev_share_pct
    FROM city_stats
)
SELECT * FROM ranked WHERE rev_rank <= 15 ORDER BY rev_rank;

-- 7. Segmentasi Pelanggan berbasis Spend Quartile & Frequency (98.759 Pelanggan)
WITH cust_agg AS (
    SELECT
        customer_id,
        COUNT(*) AS txn_count,
        SUM(quantity) AS total_units,
        ROUND(SUM(net_revenue), 2) AS total_net_revenue,
        ROUND(AVG(net_revenue), 2) AS avg_order_value,
        ROUND(100.0 * SUM(discount_amount) / SUM(gross_revenue), 2) AS disc_utilization_pct
    FROM clean.fact_sales
    GROUP BY customer_id
),
cust_quartiles AS (
    SELECT *,
        NTILE(4) OVER (ORDER BY total_net_revenue DESC) AS spend_quartile
    FROM cust_agg
)
SELECT
    CASE spend_quartile
        WHEN 1 THEN 'Q1 - Top Spenders (Top 25%)'
        WHEN 2 THEN 'Q2 - Upper-Mid (25%-50%)'
        WHEN 3 THEN 'Q3 - Lower-Mid (50%-75%)'
        WHEN 4 THEN 'Q4 - Low Spenders (Bottom 25%)'
    END AS customer_segment,
    COUNT(*) AS customer_count,
    ROUND(AVG(txn_count), 1) AS avg_txns,
    ROUND(AVG(total_net_revenue), 2) AS avg_ltv_period,
    ROUND(SUM(total_net_revenue), 2) AS segment_net_revenue,
    ROUND(100.0 * SUM(total_net_revenue) / SUM(SUM(total_net_revenue)) OVER (), 2) AS revenue_share_pct,
    ROUND(AVG(avg_order_value), 2) AS avg_order_value
FROM cust_quartiles
GROUP BY spend_quartile
ORDER BY spend_quartile;

-- 8. Analisis Dampak Diskon per Kategori Produk
SELECT
    p.category_name,
    ROUND(100.0 * COUNT(*) FILTER (WHERE f.discount_rate > 0) / COUNT(*), 2) AS discounted_txn_pct,
    ROUND(100.0 * SUM(f.discount_amount) / SUM(f.gross_revenue), 2) AS effective_discount_pct,
    ROUND(AVG(f.quantity) FILTER (WHERE f.discount_rate = 0), 2) AS avg_qty_no_disc,
    ROUND(AVG(f.quantity) FILTER (WHERE f.discount_rate = 0.1), 2) AS avg_qty_10_disc,
    ROUND(AVG(f.quantity) FILTER (WHERE f.discount_rate = 0.2), 2) AS avg_qty_20_disc,
    ROUND(SUM(f.discount_amount), 2) AS total_discount_given,
    ROUND(SUM(f.net_revenue), 2) AS total_net_revenue
FROM clean.fact_sales f
INNER JOIN clean.dim_products p ON f.product_id = p.product_id
GROUP BY p.category_name
ORDER BY total_discount_given DESC;
