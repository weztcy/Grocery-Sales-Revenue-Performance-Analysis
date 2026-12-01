# Grocery Sales & Revenue Performance Analysis

![Project Banner](screenshots/banner.webp)

![Project Type](https://img.shields.io/badge/Project_Type-Code--Based_Analytics-blue)
![Primary Language](https://img.shields.io/badge/Primary_Language-SQL-blue)
![Analytics Tools](https://img.shields.io/badge/Analytics_Tools-DuckDB_%7C_Python-orange)
![Data Processing](https://img.shields.io/badge/Data_Processing-SQL_%7C_DuckDB-informational)
![Visualization Tools](https://img.shields.io/badge/Visualization_Tools-Recharts_%7C_Canva-purple)
![Dashboard Platform](https://img.shields.io/badge/Dashboard_Platform-Next.js_Web_Dashboard-red)
![Dataset Format](https://img.shields.io/badge/Dataset_Format-CSV_%2F_DuckDB-green)
![Project Status](https://img.shields.io/badge/Project_Status-Completed-success)
![Project Year](https://img.shields.io/badge/Project_Year-2026-blue)
![License](https://img.shields.io/badge/License-MIT-yellow)

## Project Overview

This project delivers an end-to-end SQL data analytics pipeline, interactive web dashboard, and executive presentation evaluating commercial sales and revenue performance across a U.S. grocery retail network. Covering 6,758,125 transactions across 98,759 customers, 452 product SKUs, 11 categories, 23 sales employees, and 96 active cities, the analysis reconstructs missing transaction totals, normalizes partial-month reporting windows, quantifies promotional discount effectiveness, and isolates the primary revenue drivers across price tiers and customer spend quartiles.

## Business Understanding

Commercial leadership requires transparent visibility into net revenue realization, promotional discount efficiency, and assortment productivity across an omnichannel-scale grocery retail catalog. In the raw transactional export, the `TotalPrice` field is populated with `0.0` across 100% of records, `67,526` transactions lack timestamps, and May 2018 contains only 9 active calendar days (`2018-05-01` to `2018-05-09`), creating substantial risk of misreporting if analyzed naively.

- **Problem Statement:** How can the business accurately reconstruct realized net revenue across 6.76M records, evaluate whether 10% and 20% discounts drive incremental basket volume or erode Average Order Value (AOV), and identify the highest-leverage categories, price tiers, customer quartiles, staff, and cities?
- **Objective 1 — Auditable Revenue Foundation:** Build a non-destructive three-layer SQL architecture (`raw`, `clean`, `analytics`) in DuckDB with 100% row reconciliation.
- **Objective 2 — Normalized Trend & Run-Rate Tracking:** Measure monthly performance and daily revenue run-rates from January 1 to May 9, 2018 without partial-month distortion.
- **Objective 3 — Discount & Pricing Evaluation:** Quantify the impact of 0%, 10%, and 20% discount tiers on average units per transaction, AOV, and gross-to-net leakage across all 11 categories and 4 price tiers.
- **Objective 4 — Commercial Segmentation:** Map revenue concentration across customer spend quartiles (`NTILE(4)`), 23 sales personnel, and 96 U.S. cities to guide merchandising and promotional guardrails.

## Dataset & Data Sources

The project analyzes seven relational CSV source tables structured in a snowflake schema centered on `sales.csv`, complemented by three cleaned dimension exports (`clean_products.csv`, `clean_employees.csv`, `clean_geography.csv`) and a unified DuckDB analytical database (`dataset/grocery_sales.duckdb`). Because `dataset/sales.csv` (493.07 MB) and `dataset/grocery_sales.duckdb` (587.01 MB) exceed GitHub's 100 MB file limit, they are excluded via `.gitignore` and reproduced locally from the SQL pipeline.

| Dataset | Source | Period | Rows | Columns | Format |
|---|---|---|---|---|---|
| `sales.csv` | `dataset/sales.csv` (Retail POS Fact) | Jan 1 – May 9, 2018 (+67,526 undated) | 6,758,125 | 9 | CSV |
| `customers.csv` | `dataset/customers.csv` (Customer Master) | Snapshot (Cutoff May 9, 2018) | 98,759 | 6 | CSV |
| `products.csv` | `dataset/products.csv` (Product Catalog) | Snapshot (Cutoff May 9, 2018) | 452 | 9 | CSV |
| `categories.csv` | `dataset/categories.csv` (Product Categories) | Static Reference | 11 | 2 | CSV |
| `employees.csv` | `dataset/employees.csv` (Sales Staff) | Static Reference | 23 | 8 | CSV |
| `cities.csv` | `dataset/cities.csv` (Active U.S. Cities) | Static Reference | 96 | 4 | CSV |
| `countries.csv` | `dataset/countries.csv` (Country Lookup) | Static Reference | 206 | 3 | CSV |
| `clean_*.csv` | `dataset/clean_products.csv`, `clean_employees.csv`, `clean_geography.csv` | Derived Cleaned Dimensions | 452 / 23 / 96 | 14 / 9 / 7 | CSV |

## Tech Stack

| Category | Technology | Purpose |
|---|---|---|
| Query Language | PostgreSQL-Compatible SQL | Data profiling, non-destructive cleaning, feature engineering, CTEs, window functions, and analytical views |
| Analytical Engine | DuckDB | High-speed columnar SQL execution across 6.76M transaction rows and pre-aggregated analytics cubes |
| Automation & Runner | Python | Orchestrating sequential SQL pipeline execution (`scripts/run_sql.py`) and backend database querying |
| Web Dashboard Framework | Next.js, React, TypeScript | Interactive dark-mode executive dashboard (`dashboard/sql/`) with dynamic filter API routes |
| Styling & Icons | Tailwind CSS, Lucide React | Responsive layout, dark-mode telemetry styling, and clean executive iconography |
| Data Visualization | Recharts, Canva | Interactive bar/combo charts in the web dashboard and 15-slide executive presentation deck |
| Presentation Deliverables | PowerPoint (PPTX), PDF | Offline executive briefing decks stored in `presentation/` |

## Analytical Workflow

All ten standardized Data Analytics stages were executed sequentially and documented in dedicated Markdown reports inside `reports/`.

| No. | Workflow | Status | Documentation |
|---|---|---|---|
| 1 | Business Understanding | Mandatory (Completed) | [01. Business Understanding.md](reports/01.%20Business%20Understanding.md) |
| 2 | Data Understanding & Inspection | Mandatory (Completed) | [02. Data Understanding.md](reports/02.%20Data%20Understanding.md) |
| 3 | Data Profiling & Quality Assessment | Mandatory (Completed) | [03. Data Profiling & Quality Assessment.md](reports/03.%20Data%20Profiling%20%26%20Quality%20Assessment.md) |
| 4 | Data Cleaning | Conditional (Performed) | [04. Data Cleaning.md](reports/04.%20Data%20Cleaning.md) |
| 5 | Data Transformation & Preparation | Conditional (Performed) | [05. Data Transformation.md](reports/05.%20Data%20Transformation.md) |
| 6 | Exploratory Data Analysis (EDA) | Mandatory (Completed) | [06. Exploratory Data Analysis.md](reports/06.%20Exploratory%20Data%20Analysis.md) |
| 7 | Statistical Analysis | Conditional (Performed) | [07. Data Analysis.md](reports/07.%20Data%20Analysis.md) |
| 8 | Data Visualization | Mandatory (Completed) | [08. Data Visualization.md](reports/08.%20Data%20Visualization.md) |
| 9 | Insight Generation & Interpretation | Mandatory (Completed) | [09. Business Insights & Recommendations.md](reports/09.%20Business%20Insights%20%26%20Recommendations.md) |
| 10 | Reporting & Business Recommendation | Mandatory (Completed) | [10. Data Analysis Presentation.md](reports/10.%20Data%20Analysis%20Presentation.md) |

## Data Cleaning

Data profiling in `scripts/03_data_quality.sql` confirmed zero primary key duplicates and zero orphan foreign keys across all seven tables, allowing `scripts/04_cleaning_transformation.sql` to focus non-destructively on five structural quality issues without dropping valid sales records.

| Issue Identified | Affected Table & Column | Cleaning Action | Rows Affected | Rationale |
|---|---|---|---|---|
| Zeroed transaction totals | `raw.sales.TotalPrice` | Replaced with reconstructed `gross_revenue`, `discount_amount`, and `net_revenue` | 6,758,125 (100%) | Restores lost commercial revenue metrics using catalog `Price` and `Discount` |
| Missing transaction timestamps | `raw.sales.SalesDate` | Retained in `clean.fact_sales` with boolean flag `has_valid_date = FALSE` | 67,526 (1.00%) | Prevents fabricated date imputation while keeping aggregate revenue 100% accurate |
| Trailing/leading whitespace | Dimension string columns | Applied `TRIM()` across category, product, city, customer, and employee names | All dimension rows | Ensures reliable grouping, joins, and UI display consistency |
| `'Unknown'` string placeholders | `raw.products.Resistant`, `IsAllergic` | Converted to `NULL` in `*_clean` columns via `NULLIF(..., 'Unknown')` while keeping `*_raw` | 140 / 130 SKUs | Separates missing metadata from valid categorical attributes |
| Country code mismatch | `raw.countries.CountryCode` (`CountryID = 32`) | Standardized `United States` to `'US'` in `standardized_country_code` (keeping `raw_country_code = 'AR'`) | 96 active cities | Aligns geographic ISO coding while preserving source auditability |

1. Execute quality checks across raw tables to quantify null rates, key uniqueness, and domain ranges (`scripts/03_data_quality.sql`).
2. Trim string attributes and normalize country codes (`CountryID = 32` to `'US'`) while retaining raw columns for traceability.
3. Convert `'Unknown'` product flags to `NULL` and cast `Zipcode` to `VARCHAR` and `VitalityDays` to `INTEGER`.
4. Reconstruct transaction revenue values and tag missing `SalesDate` rows with `has_valid_date` instead of deleting records.
5. Reconcile row counts between `raw.*` and `clean.*`, verifying `6,758,125` source rows equal `6,758,125` clean fact rows.

## Data Transformation & Preparation

Transformation logic in `scripts/04_cleaning_transformation.sql` and `scripts/07_views.sql` integrates the snowflake dimensions into `clean.fact_sales`, engineers commercial segmentation variables, and pre-computes analytical summary cubes in `analytics.*` for sub-100ms dashboard responsiveness.

| Transformation / Feature | Target Table | SQL Logic / Formula | Analytical Purpose |
|---|---|---|---|
| `gross_revenue`, `discount_amount`, `net_revenue` | `clean.fact_sales` | `ROUND(Quantity * unit_price, 2)`, `ROUND(Quantity * unit_price * Discount, 2)`, `ROUND(Quantity * unit_price * (1.0 - Discount), 2)` | Core financial reconciliation (`$4.47B` gross, `$133.81M` discount, `$4.33B` net) |
| `discount_tier` | `clean.fact_sales` | Bucketed into `'No Discount (0%)'`, `'Discount 10%'`, `'Discount 20%'` | Evaluates volume lift and AOV erosion per promotion tier |
| `price_tier` | `clean.dim_products` | `Budget (< $25)`, `Mid-Low ($25-$49.99)`, `Mid-High ($50-$74.99)`, `Premium (>= $75)` | Isolates revenue concentration by SKU price bracket |
| `is_perishable`, `age_years`, `tenure_years` | `clean.dim_products`, `clean.dim_employees` | `VitalityDays > 0`; `DATE_DIFF('day', ..., DATE '2018-05-09') / 365.25` | Evaluates shelf-life mix and staff tenure correlation |
| `spend_quartile` | `analytics.agg_customer_segments` | `NTILE(4) OVER (ORDER BY total_net_revenue DESC)` | Segments 98,759 customers into Q1–Q4 spend tiers |
| `agg_dashboard_slice`, `agg_daily_trend` | `analytics.*` | Multi-dimensional pre-aggregated summary tables (50,646 and 4,257 rows) | Powers real-time global filtering across 6.76M records |

1. Standardize data types (`VARCHAR` zipcodes, `INTEGER` vitality days, concatenated full names) across cleaned dimensions.
2. Join `raw.sales` with `clean.dim_products` and `clean.dim_customers` at transaction grain (`SalesID`) without fan-out duplication.
3. Derive temporal attributes (`sales_year_month`, `sales_date`, `day_of_week_name`, `sales_hour`) for calendar and hourly profiling.
4. Compute customer quartiles via `NTILE(4)` window functions and materialize `analytics.*` summary tables and views.
5. Export lightweight clean reference CSVs (`clean_products.csv`, `clean_employees.csv`, `clean_geography.csv`) and validate global financial totals.

## Statistical Analysis

Descriptive profiling, quantile dispersion, and Pearson correlation analyses in `scripts/05_eda.sql` and `scripts/06_analysis.sql` test linear relationships between price, promotional discount rates, basket quantities, and realized order values across all 6,758,125 transactions.

| Statistical Metric / Pair | Observed Result | Statistical Interpretation |
|---|---|---|
| `quantity` Distribution | Mean `13.00`, SD `7.21`, Median `13.0` (IQR `7.0–19.0`, Range `1–25`) | Perfectly symmetric uniform distribution across basket sizes |
| `net_revenue` Distribution | Mean `$641.07`, SD `$547.06`, Median `$490.77` (IQR `$180.65–$983.74`, Max `$2,496.89`) | Right-skewed distribution driven by the product of uniform `Quantity × Price` |
| Pearson $r$ (`unit_price` vs `quantity`) | `-0.0002` | Zero linear price elasticity; higher-priced SKUs sell in identical unit quantities |
| Pearson $r$ (`discount_rate` vs `quantity`) | `+0.0002` | Zero promotional volume lift; discounted orders maintain ~13.00 units |
| Pearson $r$ (`unit_price` vs `net_revenue`) | `+0.6588` | Catalog unit price is the single strongest driver of order value variance |
| Pearson $r$ (`quantity` vs `net_revenue`) | `+0.6497` | Basket unit quantity contributes nearly equally to order value variance |

```sql
-- Pearson correlation matrix across transaction drivers (scripts/05_eda.sql)
SELECT
    ROUND(CORR(unit_price, quantity), 4) AS corr_price_qty,
    ROUND(CORR(discount_rate, quantity), 4) AS corr_disc_qty,
    ROUND(CORR(unit_price, discount_rate), 4) AS corr_price_disc,
    ROUND(CORR(quantity, net_revenue), 4) AS corr_qty_net_rev,
    ROUND(CORR(unit_price, net_revenue), 4) AS corr_price_net_rev
FROM clean.fact_sales;
```

## Data Dictionary

Key fields from the reconciled analytical star model (`clean.fact_sales`, `clean.dim_products`, `clean.dim_customers`, `clean.dim_employees`, and `clean.dim_geography`) are documented below.

| Field | Data Type | Description |
|---|---|---|
| `sales_id` | `BIGINT` | Unique primary key per line-item transaction (`6,758,125` rows) |
| `transaction_number` | `VARCHAR` | Unique alphanumeric receipt identifier (100% distinct) |
| `quantity` | `BIGINT` | Units purchased per transaction (integer range `1` to `25`) |
| `unit_price` | `DOUBLE` | Catalog SKU price in USD (`$0.0449` to `$99.8755`) |
| `discount_rate` | `DOUBLE` | Applied promotional discount rate (`0.0`, `0.1`, or `0.2`) |
| `discount_tier` | `VARCHAR` | Categorical promotion bucket (`No Discount (0%)`, `Discount 10%`, `Discount 20%`) |
| `gross_revenue` | `DOUBLE` | Pre-discount transaction value (`ROUND(quantity * unit_price, 2)`) |
| `discount_amount` | `DOUBLE` | Promotional cost absorbed (`ROUND(quantity * unit_price * discount_rate, 2)`) |
| `net_revenue` | `DOUBLE` | Realized transaction revenue (`ROUND(quantity * unit_price * (1.0 - discount_rate), 2)`) |
| `sales_year_month` | `VARCHAR` | Year-month partition (`2018-01` through `2018-05`, or `NULL` when undated) |
| `has_valid_date` | `BOOLEAN` | Flag distinguishing dated records (`6,690,599`) from undated records (`67,526`) |
| `price_tier` | `VARCHAR` | SKU price bracket (`Budget`, `Mid-Low`, `Mid-High`, `Premium`) |
| `is_perishable` | `BOOLEAN` | Shelf-life indicator derived from `vitality_days > 0` |
| `spend_quartile` | `INTEGER` | Customer spending tier (`1` = Top 25% to `4` = Bottom 25% via `NTILE(4)`) |

## SQL Queries

PostgreSQL-compatible SQL scripts in `scripts/` implement schema definition ([01_schema.sql](scripts/01_schema.sql)), ingestion ([02_load_data.sql](scripts/02_load_data.sql)), quality auditing ([03_data_quality.sql](scripts/03_data_quality.sql)), cleaning and transformation ([04_cleaning_transformation.sql](scripts/04_cleaning_transformation.sql)), EDA ([05_eda.sql](scripts/05_eda.sql)), business analysis ([06_analysis.sql](scripts/06_analysis.sql)), and pre-aggregated views ([07_views.sql](scripts/07_views.sql)).

```sql
-- Customer Spend Quartile Segmentation via NTILE(4) (scripts/06_analysis.sql)
WITH cust_agg AS (
    SELECT
        customer_id,
        COUNT(*) AS txn_count,
        ROUND(SUM(net_revenue), 2) AS total_net_revenue,
        ROUND(AVG(net_revenue), 2) AS avg_order_value
    FROM clean.fact_sales
    GROUP BY customer_id
),
cust_quartiles AS (
    SELECT *, NTILE(4) OVER (ORDER BY total_net_revenue DESC) AS spend_quartile
    FROM cust_agg
)
SELECT
    spend_quartile,
    COUNT(*) AS customer_count,
    ROUND(AVG(txn_count), 1) AS avg_txns,
    ROUND(SUM(total_net_revenue), 2) AS segment_net_revenue,
    ROUND(100.0 * SUM(total_net_revenue) / SUM(SUM(total_net_revenue)) OVER (), 2) AS revenue_share_pct,
    ROUND(AVG(avg_order_value), 2) AS avg_order_value
FROM cust_quartiles
GROUP BY spend_quartile
ORDER BY spend_quartile;
```

## Data Pipeline & ETL

The ETL workflow separates immutable raw ingestion from cleaned relational modeling and pre-aggregated analytics tables inside `dataset/grocery_sales.duckdb`, which serves both static SQL reporting and the live Next.js dashboard API.

```mermaid
flowchart LR
    A["7 Raw CSV Files (dataset/)"] --> B["raw.* Schema (01_schema & 02_load_data)"]
    B --> C["Data Quality Audit (03_data_quality.sql)"]
    C --> D["clean.* Star Schema (04_cleaning_transformation.sql)"]
    D --> E["analytics.* Views & Cubes (07_views.sql)"]
    E --> F["Next.js API & Recharts Dashboard (dashboard/sql/)"]
```

1. **Extract & Load (`01_schema.sql`, `02_load_data.sql`):** Ingest all seven CSV datasets into `raw.*` tables in DuckDB via `read_csv_auto()`.
2. **Audit (`03_data_quality.sql`):** Validate row counts, null distributions, primary key uniqueness, foreign key integrity, and domain ranges.
3. **Clean & Transform (`04_cleaning_transformation.sql`):** Build normalized `clean.dim_*` tables and `clean.fact_sales` with reconstructed revenue and date flags, exporting clean dimension CSVs.
4. **Aggregate & Serve (`07_views.sql`, `dashboard/sql/src/lib/db.ts`):** Materialize `analytics.*` cubes and views queried by server-side Next.js routes with parameterized filtering.

## Dashboard

The interactive dark-mode analytics dashboard provides commercial leaders and category managers with real-time visibility into revenue performance, daily run-rate normalization, promotional discount leakage, price-tier concentration, customer quartile behavior, and top SKUs, staff, and cities. Built with Next.js, TypeScript, Tailwind CSS, and Recharts backed by DuckDB (`dashboard/sql/`), the interface supports synchronized multi-dimensional slicing across the full 6.76M-transaction dataset.

![Grocery Sales & Revenue Performance Full-Page Dashboard](dashboard/exports/dashboard_full-page.png)

The full-page dashboard layout pairs a persistent left navigation sidebar and period-context callout with a top global filter bar, followed by five executive KPI summary cards, monthly combo bar-and-line run-rate trends, horizontal category share rankings, discount effectiveness comparisons, price-tier breakdowns, customer quartile progress bars, top-10 entity tables, and executive insight cards.

**Key Performance Indicators (KPIs):**
- **Total Net Revenue (`$4.33B`):** Aggregate realized sales calculated as $\sum (\text{Quantity} \times \text{Price} \times (1 - \text{Discount}))$ alongside `$4.47B` Gross Revenue.
- **Total Transactions (`6.76M`):** Complete count of line-item transactions (`6,758,125`), explicitly noting `67,526` undated records included in global totals.
- **Average Order Value (`$641.07`):** Mean realized net revenue per transaction (`Total Net Revenue / Total Transactions`).
- **Total Units Sold (`87.88M`):** Aggregate unit volume (`87,882,708` units) averaging `13.00` units per transaction across all tiers.
- **Total Discount Cost (`$133.8M`):** Cumulative gross-to-net promotional cost (`$133,813,561.49`), representing a `3.00%` effective discount rate.

**Interactive Features & Slicers:**
- **Period Selector:** Filters metrics across `2018-01` through `2018-05` (9-day partial month) and `Undated` records.
- **Product Category Filter:** Isolates KPIs, monthly run-rates, and discount metrics across any of the 11 grocery categories.
- **Discount Tier Slicer:** Compares `No Discount (0%)`, `Discount 10%`, and `Discount 20%` cohorts dynamically.
- **Price Tier Selector:** Slices performance across `Premium (>= $75)`, `Mid-High ($50-$74.99)`, `Mid-Low ($25-$49.99)`, and `Budget (< $25)` SKU segments.

**Deliverable & Access Links:**
- **Dashboard Source Application:** [dashboard/sql/](dashboard/sql/)
- **DuckDB Query Bridge:** [dashboard/sql/src/lib/db.ts](dashboard/sql/src/lib/db.ts)
- **Full-Page Dashboard Export:** [dashboard_full-page.png](dashboard/exports/dashboard_full-page.png)

## Data Visualizations

Analytical findings and executive storytelling from the SQL investigation are presented through 15 structured presentation slides (`Slide 01.webp` through `Slide 15.webp`) designed in a unified dark-navy and emerald visual theme:

### Slide 01 — Executive Cover: Grocery Sales & Revenue Performance Analysis

![Slide 01 — Executive Cover: Grocery Sales & Revenue Performance Analysis](screenshots/Slide%2001.webp)

The opening title slide establishes the analytical scope for the grocery retail sales and revenue performance review in 2026 (`2018` transactional cohort). It frames the visual identity and authorship for executive stakeholders before transitioning into quantitative KPI findings.

### Slide 02 — Executive Summary

![Slide 02 — Executive Summary](screenshots/Slide%2002.webp)

Three headline metric cards summarize the scale of the business: `6,758,125` retail transactions, `$4.33 billion` in realized Net Revenue (`$641.07` AOV), and `$133.81 million` in promotional discount cost (`3.00%` of `$4.47B` Gross Revenue). The narrative highlights that while the core revenue engine is large and stable, unconditioned discounting creates substantial recoverable leakage.

### Slide 03 — Business Context & Problem Statement

![Slide 03 — Business Context & Problem Statement](screenshots/Slide%2003.webp)

A hub-and-spoke structural diagram maps the retail network footprint across `96` U.S. cities, `98,759` active customers, `452` SKUs, and `23` sales staff. Alongside the footprint, the management problem statement defines the need to standardize net revenue measurement, separate productive promotions from margin leakage, and direct resources toward high-yield segments.

### Slide 04 — Business Objectives & Analytical Questions

![Slide 04 — Business Objectives & Analytical Questions](screenshots/Slide%2004.webp)

Five numbered analytical questions structure the investigation from net revenue sizing and discount lift testing to category/price-tier drivers, customer-staff-city productivity, and 30–90 day pilot interventions. Each question establishes a traceable link between SQL metrics and commercial decision-making.

### Slide 05 — Dataset Overview & Scope

![Slide 05 — Dataset Overview & Scope](screenshots/Slide%2005.webp)

The schema architecture diagram illustrates how the `6.76M`-row transaction fact table connects across customer, product/SKU, city, sales staff, promotion, and calendar dimensions. It defines the active evaluation window of `129` calendar days (`Jan 1 – May 9, 2018`), `11` product categories, and `3` discount tiers while noting the absence of COGS data.

### Slide 06 — Data Quality & Preparation

![Slide 06 — Data Quality & Preparation](screenshots/Slide%2006.webp)

A five-stage horizontal pipeline outlines the non-destructive quality protocol: `01 Profiling`, `02 Validation`, `03 Standardization`, `04 Reconciliation`, and `05 Publication` into `clean` and `analytics` layers. The slide emphasizes full auditability where zero transactions were silently dropped and every exclusion rule carries a documented quantitative flag.

### Slide 07 — Analytical Methodology & Approach

![Slide 07 — Analytical Methodology & Approach](screenshots/Slide%2007.webp)

This visual maps the complete ten-step workflow from raw ingestion (`1. Ingest`), profiling, validation, cleaning, and modeling through KPI definition, pre-aggregation, analysis, visualization, and executive review (`10. Review`). It traces the lineage path `RAW -> CLEAN -> ANALYTICS -> INTERACTIVE DASHBOARD` used to ensure single-source-of-truth consistency.

### Slide 08 — Overall Performance Overview

![Slide 08 — Overall Performance Overview](screenshots/Slide%2008.webp)

Daily run-rate normalization across the `129` dated active days establishes baseline operational velocity at `$641.07` Net Revenue per transaction, `51,865` transactions per day, and `$33.25M` Net Revenue per day. The accompanying bar chart contrasts daily transaction volume, daily net revenue, and daily discount cost to show steady operational throughput.

### Slide 09 — Key Findings I: The Discount Paradox

![Slide 09 — Key Findings I: The Discount Paradox](screenshots/Slide%2009.webp)

Three color-coded tier cards compare the `0%` baseline (preserved margin), `10%` tier (efficiency test), and `20%` tier (critical leakage zone) across all `11` categories. Because average units per order remain flat around `13.00` across all tiers, the `$133.81M` discount spend (`$19.80` per transaction overall) erodes AOV without generating incremental volume lift.

### Slide 10 — Key Findings II: Category & Price Tier Performance

![Slide 10 — Key Findings II: Category & Price Tier Performance](screenshots/Slide%2010.webp)

A 2×2 portfolio matrix classifies product assortments by volume and unit price into revenue engines (`High Volume / High Price`), niche premium (`Low Volume / High Price`), traffic builders (`High Volume / Low Price`), and rationalization candidates (`Low Volume / Low Price`). Paired with the `HIGH PRICE TIER` callout, it explains why SKUs priced `>= $50` drive `76.74%` of total Net Revenue.

### Slide 11 — Key Findings III: Customers, Sales Staff & Cities

![Slide 11 — Key Findings III: Customers, Sales Staff & Cities](screenshots/Slide%2011.webp)

Three operational scorecards summarize stakeholder and geographic distribution across `98,759` customers, `23` sales staff, and `96` U.S. cities. They spotlight the contrast between Q1 customer spend concentration (`44.1%` of revenue) and Q2–Q3 upsell potential alongside highly balanced execution across staff and city territories.

### Slide 12 — Business Insights & Implications

![Slide 12 — Business Insights & Implications](screenshots/Slide%2012.webp)

This two-column synthesis contrasts actionable commercial levers (controlled promotional experiments, margin-aware lift tracking, and targeted tier/segment allocation) against key analytical caveats. Specifically, it flags that observational SQL correlations do not prove causal elasticity, the `129`-day span limits annual seasonality claims, and staff/city comparisons require mix controls.

### Slide 13 — Business Recommendations & Action Plan

![Slide 13 — Business Recommendations & Action Plan](screenshots/Slide%2013.webp)

Three prioritized action rows translate findings into operational initiatives: `P1` promotion guardrails targeting `10%–20%` discounts (monitored via incremental revenue, margin, and AOV), `P2` commercial segmentation targeting Q4/Q2–Q3 customers and high price tiers, and `P3` execution benchmarking across all `23` staff and `96` cities.

### Slide 14 — Conclusion & 90-Day Roadmap

![Slide 14 — Conclusion & 90-Day Roadmap](screenshots/Slide%2014.webp)

A phased implementation timeline organizes execution across `0–30 Days` (locking KPI definitions, promo baselines, and owners), `31–60 Days` (running controlled A/B pilots and weekly lift reviews), and `61–90 Days` (scaling winning mechanics and eliminating unproductive discount leakage). The closing takeaway shifts commercial focus from discount frequency to net value creation.

### Slide 15 — Appendix: KPI Definitions & Reconciliation

![Slide 15 — Appendix: KPI Definitions & Reconciliation](screenshots/Slide%2015.webp)

The reference appendix documents exact mathematical definitions and reconciled totals for `Gross Revenue` (`∑ qty × unit price`), `Discount Amount` (`$133.81M`), `Net Revenue` (`$4.33B`), `AOV` (`$641.07`), and `Active Day` (`129` days). It guarantees that every executive dashboard figure reproduces cleanly from `raw -> clean -> analytics`.

## Key Findings & Insights

- **Scale & Daily Run-Rate Stability:** Total Net Revenue reached `$4,332,446,326.82` (`$4.47B` Gross Revenue minus `$133.81M` discounts) across `6,758,125` transactions and `87,882,708` units. After normalizing active days, daily revenue run-rate remained remarkably stable between `$33.19M/day` (February) and `$33.31M/day` (May 1–9), proving May's lower nominal total (`$299.83M`) is purely a 9-day partial-month artifact.
- **The Discount Paradox (Zero Volume Lift):** Across `0%` (`80.01%` of orders), `10%` (`10.02%`), and `20%` (`9.97%`) discount tiers, average units per transaction stayed virtually identical (`13.00`, `13.02`, and `13.00` units; Pearson `r = +0.0002`). The `20%` tier alone absorbed `$89.03M` (`66.5%` of total discount cost) while compressing AOV from `$660.87` down to `$528.31`.
- **Price-Tier Revenue Concentration:** `Premium (>= $75)` SKUs (`116` SKUs) generated `$1,892.89M` (`43.69%` share, AOV `$1,091.28`), and `Mid-High ($50–$74.99)` SKUs (`121` SKUs) added `$1,431.92M` (`33.05%`), meaning `76.74%` of Net Revenue comes from products priced `>= $50`, whereas `Budget (< $25)` (`111` SKUs) contributed only `5.84%` (`$252.84M`).
- **Category & SKU Dynamics:** `Confections` (`$556.93M`, `12.85%`) and `Meat` (`$492.89M`, `11.38%`) led aggregate revenue, while `Grain` achieved the highest revenue productivity (`$11.57M/SKU`) and AOV (`$775.10`). Top SKU `Bread - Calabrese Baguette` (`$18.87M`, price `$98.60`, `197,257` units) vs. bottom SKU `Bread Crumbs - Japanese Style` (`$8,524.69`, price `$0.04`, `195,920` units) confirms catalog price—not unit volume—drives SKU revenue dispersion.
- **Customer Quartile AOV Gap vs. Balanced Execution:** Top-quartile customers (`Q1`, `24,690` customers) generated `$1,911.28M` (`44.12%`) with an AOV of `$1,089.05`, compared to `Q4`'s `$296.66M` (`6.85%`, AOV `$181.12`), even though purchase frequency was nearly identical (`71.5` vs `67.3` transactions). Sales across all `23` employees (`$186.32M–$190.04M`) and `96` cities (top 15 cities = `16.35%`) are evenly distributed with low concentration risk.

| Finding | Evidence / Metric | Interpretation |
|---|---|---|
| Partial-month illusion in May 2018 | `$299.83M` in 9 days = `$33.31M/day` vs `$33.24M/day` in April (`+0.21%`) | Operational demand did not slow in May; tracking must rely on Daily Run-Rate |
| Unproductive 20% discount leakage | `$89.03M` discount cost; `13.00` avg units vs `13.00` at 0% (`r = +0.0002`) | Flat unconditional discounting lowers AOV (`$660.87 -> $528.31`) without basket lift |
| Price-driven revenue concentration | `76.74%` Net Revenue from SKUs `>= $50`; `r = +0.6588` (`unit_price` vs `net_revenue`) | Assortment mix and upselling toward Mid-High/Premium tiers outweigh traffic volume |
| Q1–Q4 customer AOV divergence | `Q1` AOV `$1,089.05` (`44.12%` share) vs `Q4` AOV `$181.12` (`6.85%` share) | Frequency (`~67–71` orders) is already uniform; `Q2–Q3` (`49,380` customers) are prime upsell targets |
| Low employee & geographic concentration | Staff range `$186.32M–$190.04M` (`2.0%` spread); Top 10 cities `10.98%` | Business exhibits minimal single-rep or single-city dependency risk |

## Reporting & Business Recommendations

The evidence confirms a high-throughput `$4.33B` commercial base whose primary near-term upside lies in reforming promotional discount mechanics, upgrading data capture integrity, and shifting basket mix upward among active mid-tier shoppers rather than pursuing raw transaction frequency.

1. **Redesign Unconditional 20% Discounts into Conditional Promotions (`HIGH` Priority):** Replace flat 10%–20% markdowns (`$133.81M` cost) with threshold-based mechanics (e.g., minimum `>= 16` units or cross-category bundles pairing `Confections` with `Grain`/`Dairy`), validated via a 5–10 city controlled A/B pilot targeting `< 2.5%` effective discount rate and `> 15` units per discounted order.
2. **Remediate POS & ETL Data Capture (`TotalPrice` & `SalesDate`) (`HIGH` Priority):** Enforce automated `TotalPrice` calculation and mandatory transaction timestamp logging at the point-of-sale integration layer to eliminate `100%` zeroed source totals and `67,526` undated transactions (`1.00%` missing date rate).
3. **Launch Price-Tier Upselling for Q2 & Q3 Customers (`MEDIUM` Priority):** Target the `49,380` established `Q2` and `Q3` customers—who already transact `~67.5` times per period—with curated `Mid-High` and `Premium` add-on recommendations in high-yield categories (`Grain`, `Dairy`, `Snails`) to raise basket AOV without incremental acquisition spend.
4. **Audit Budget-Tier SKUs with Cost-of-Goods Data (`STRATEGIC` Priority):** Integrate product COGS and supplier margin data to review the `111` `Budget (< $25)` SKUs (`5.84%` revenue share, including `$0.04` items) for complementary bundling or shelf rationalization.

## Analysis Presentation

Executive briefing deliverables summarizing the business context, data quality audit, SQL methodology, quantitative findings, and 90-day action roadmap are provided in both editable PowerPoint and static PDF formats inside `presentation/`.

- **Executive Summary & Context:** Covers `6.76M` transactions, `$4.33B` Net Revenue, `$133.81M` discount cost, and snowflake dataset scope (`129` active days).
- **Deep-Dive Findings:** Presents the discount paradox across 11 categories, price-tier dominance (`76.74%` share from `>= $50` SKUs), and `Q1–Q4` customer quartile segmentation.
- **Action Plan & Reconciliation Appendix:** Outlines `P1–P3` recommendations, a 0–90 day rollout roadmap, and exact KPI mathematical definitions.
- **PowerPoint Presentation:** [Grocery Sales & Revenue Performance Analysis.pptx](presentation/Grocery%20Sales%20%26%20Revenue%20Performance%20Analysis.pptx)
- **PDF Presentation:** [Grocery Sales & Revenue Performance Analysis.pdf](presentation/Grocery%20Sales%20%26%20Revenue%20Performance%20Analysis.pdf)

## Reproducibility & Execution

Because `dataset/sales.csv` (493.07 MB) and `dataset/grocery_sales.duckdb` (587.01 MB) are excluded from Git version control, place the raw `sales.csv` file in `dataset/` before rebuilding the DuckDB database and launching the Next.js dashboard locally.

1. **Install Python Dependencies:** Ensure Python 3, `duckdb`, and `pandas` are available in your environment:
   ```bash
   pip install duckdb pandas
   ```
2. **Build the DuckDB Analytical Database (`raw`, `clean`, `analytics`):** Run the numbered SQL scripts sequentially using the Python runner from the repository root:
   ```bash
   python scripts/run_sql.py scripts/01_schema.sql scripts/02_load_data.sql scripts/03_data_quality.sql scripts/04_cleaning_transformation.sql scripts/05_eda.sql scripts/06_analysis.sql scripts/07_views.sql
   ```
3. **Install & Launch the Interactive Dashboard:** Navigate to `dashboard/sql/`, install Node.js dependencies, build the production bundle, and start the server:
   ```bash
   cd dashboard/sql
   npm install
   npm run build
   npm run start
   ```
4. **Access Local Dashboard:** Open `http://localhost:3000` in a browser to test global filters across Month, Category, Discount Tier, and Price Tier.

## Contributing

Contributions to improve analytical queries, add unit tests, or extend dashboard visualizations are welcome through standard GitHub pull requests:

1. Fork the repository.
2. Create a branch for the change.
3. Make the changes.
4. Validate or test the changes when applicable.
5. Commit and push the branch.
6. Open a pull request with a clear explanation.

## License

This project is licensed under the MIT License.
See the [LICENSE](LICENSE) file for details.

## Author & Contact

**Yohanes Dimas Pratama**

- GitHub: [github.com/weztcy](https://github.com/weztcy)
- Portfolio: [yohanesdimas.com](https://yohanesdimas.com)
- LinkedIn: [linkedin.com/in/yohanes-dimas](https://www.linkedin.com/in/yohanes-dimas)
