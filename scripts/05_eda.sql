-- 05_eda.sql
-- Exploratory Data Analysis (EDA): statistik deskriptif, distribusi, tren, korelasi, dan anomali

-- 1. Statistik deskriptif variabel numerik utama pada fact_sales
SELECT
    COUNT(*) AS n_txn,
    ROUND(AVG(quantity), 2) AS mean_qty,
    ROUND(STDDEV_SAMP(quantity), 2) AS sd_qty,
    MIN(quantity) AS min_qty,
    QUANTILE_CONT(quantity, 0.25) AS p25_qty,
    QUANTILE_CONT(quantity, 0.50) AS p50_qty,
    QUANTILE_CONT(quantity, 0.75) AS p75_qty,
    MAX(quantity) AS max_qty,
    ROUND(AVG(net_revenue), 2) AS mean_net_rev,
    ROUND(STDDEV_SAMP(net_revenue), 2) AS sd_net_rev,
    ROUND(MIN(net_revenue), 2) AS min_net_rev,
    ROUND(QUANTILE_CONT(net_revenue, 0.25), 2) AS p25_net_rev,
    ROUND(QUANTILE_CONT(net_revenue, 0.50), 2) AS p50_net_rev,
    ROUND(QUANTILE_CONT(net_revenue, 0.75), 2) AS p75_net_rev,
    ROUND(MAX(net_revenue), 2) AS max_net_rev
FROM clean.fact_sales;

-- 2. Distribusi per tier diskon
SELECT
    discount_tier,
    discount_rate,
    COUNT(*) AS txn_count,
    ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 2) AS pct_txn,
    ROUND(AVG(quantity), 2) AS avg_qty,
    ROUND(AVG(unit_price), 2) AS avg_unit_price,
    ROUND(SUM(gross_revenue), 2) AS gross_revenue,
    ROUND(SUM(discount_amount), 2) AS discount_amount,
    ROUND(SUM(net_revenue), 2) AS net_revenue,
    ROUND(AVG(net_revenue), 2) AS avg_order_value
FROM clean.fact_sales
GROUP BY discount_tier, discount_rate
ORDER BY discount_rate;

-- 3. Eksplorasi tren bulanan (termasuk normalisasi run-rate harian untuk Mei yang hanya 9 hari)
SELECT
    sales_year_month,
    COUNT(DISTINCT sales_date) AS active_days,
    COUNT(*) AS txn_count,
    SUM(quantity) AS total_units,
    ROUND(SUM(net_revenue), 2) AS net_revenue,
    ROUND(SUM(net_revenue) / COUNT(DISTINCT sales_date), 2) AS daily_avg_net_revenue,
    ROUND(COUNT(*) * 1.0 / COUNT(DISTINCT sales_date), 1) AS daily_avg_txn,
    ROUND(AVG(net_revenue), 2) AS avg_order_value
FROM clean.fact_sales
WHERE has_valid_date
GROUP BY sales_year_month
ORDER BY sales_year_month;

-- 4. Eksplorasi pola hari dalam seminggu
SELECT
    day_of_week_num,
    day_of_week_name,
    COUNT(*) AS txn_count,
    ROUND(SUM(net_revenue), 2) AS net_revenue,
    ROUND(AVG(net_revenue), 2) AS avg_order_value
FROM clean.fact_sales
WHERE has_valid_date
GROUP BY day_of_week_num, day_of_week_name
ORDER BY day_of_week_num;

-- 5. Eksplorasi pola jam transaksi
SELECT
    sales_hour,
    COUNT(*) AS txn_count,
    ROUND(SUM(net_revenue), 2) AS net_revenue,
    ROUND(AVG(net_revenue), 2) AS avg_order_value
FROM clean.fact_sales
WHERE has_valid_date
GROUP BY sales_hour
ORDER BY sales_hour;

-- 6. Korelasi antar variabel transaksi
SELECT
    ROUND(CORR(unit_price, quantity), 4) AS corr_price_qty,
    ROUND(CORR(discount_rate, quantity), 4) AS corr_disc_qty,
    ROUND(CORR(unit_price, discount_rate), 4) AS corr_price_disc,
    ROUND(CORR(quantity, net_revenue), 4) AS corr_qty_net_rev,
    ROUND(CORR(unit_price, net_revenue), 4) AS corr_price_net_rev
FROM clean.fact_sales;

-- 7. Segmentasi transaksi berdasarkan nilai keranjang (Order Value Bracket)
SELECT
    CASE
        WHEN net_revenue < 200 THEN 'Low (< $200)'
        WHEN net_revenue < 600 THEN 'Medium ($200-$599.99)'
        WHEN net_revenue < 1200 THEN 'High ($600-$1,199.99)'
        ELSE 'Very High (>= $1,200)'
    END AS order_bracket,
    COUNT(*) AS txn_count,
    ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 2) AS pct_txn,
    ROUND(SUM(net_revenue), 2) AS net_revenue,
    ROUND(100.0 * SUM(net_revenue) / SUM(SUM(net_revenue)) OVER (), 2) AS pct_net_rev
FROM clean.fact_sales
GROUP BY 1
ORDER BY MIN(net_revenue);
