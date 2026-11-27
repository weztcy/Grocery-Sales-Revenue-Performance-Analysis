# Portfolio Project Data — Grocery Sales & Revenue Performance Analysis

- **Category:** `data-analysis` (`Data Analytics`)
- **Accent Color:** `emerald`
- **Target Assets Folder:** `public/images/projects/grocery_sales_revenue_performance/`
- **Required Local Images:** `banner.webp`, `slide01.webp` .. `slide15.webp`

## TypeScript Data (`ProjectCaseStudy`)

```typescript
{
  "id": "grocery-sales-revenue-performance-analysis",
  "code": "PRO-76 // DA-09",
  "title": "Grocery Sales & Revenue Performance Analysis",
  "category": "data-analysis",
  "categoryLabel": "Data Analytics",
  "year": "2026",
  "status": "Completed",
  "accentColor": "emerald",
  "repoUrl": "https://github.com/weztcy/Grocery-Sales-Revenue-Performance-Analysis",
  "license": "MIT License",
  "banner": "/images/projects/grocery_sales_revenue_performance/banner.webp",
  "summary": "SQL analytics pipeline & Next.js dashboard auditing 6.76M grocery transactions ($4.33B net revenue) to fix discount leakage & optimize pricing.",
  "projectDescription": "An end-to-end DuckDB SQL analytics pipeline and interactive Next.js dashboard evaluating 6,758,125 U.S. grocery retail transactions ($4.33B net revenue). It reconstructs zeroed sales totals, normalizes partial-month run-rates, and exposes promotional discount leakage across 452 SKUs.",
  "architectureSummary": "7 Raw CSVs -> DuckDB Three-Layer SQL Pipeline (raw, clean, analytics) -> Pre-Aggregated Cubes -> Next.js & Recharts Interactive Dashboard",
  "techStack": [
    "SQL",
    "DuckDB",
    "Python",
    "Next.js",
    "TypeScript",
    "React",
    "Tailwind CSS",
    "Recharts",
    "Canva"
  ],
  "telemetryMatrix": {
    "projectType": "Code-Based SQL & BI Dashboard",
    "targetPlatform": "DuckDB & Next.js Web App",
    "primaryDomain": "Grocery Retail Revenue Analytics",
    "architecturePipeline": "Raw -> Clean -> Analytics SQL Cubes",
    "testingAndAudit": "Verified",
    "projectStatus": "Completed",
    "projectYear": "2026"
  },
  "dataAnalyticsProjectInfo": {
    "projectType": "SQL Data Pipeline & Interactive Web BI Dashboard",
    "developmentStatus": "Completed",
    "analysisYear": "2026",
    "dataDomain": "Grocery Retail & Commercial Revenue",
    "projectCategory": "Data Analytics"
  },
  "dataAnalyticsBusinessContext": "A U.S. grocery retail network serving 98,759 customers across 96 cities lacked accurate revenue visibility because source TotalPrice values were zeroed, 67,526 orders lacked dates, and May 2018 covered only 9 days. Management needed auditable metrics to evaluate 10%-20% discount effectiveness and price-tier growth.",
  "dataAnalyticsAnalyticalObjectives": [
    {
      "title": "Reconstruct Auditable Net Revenue",
      "description": "Measure Gross Revenue, Discount Cost, Net Revenue, unit volume, and Average Order Value across all 6.76M records despite zeroed raw TotalPrice fields.",
      "targetMetric": "$4.33B Reconciled Net Revenue"
    },
    {
      "title": "Normalize Partial-Month Revenue Trends",
      "description": "Evaluate monthly performance from January to May 9, 2018 using Daily Revenue Run-Rate so partial 9-day May volume is not misread as a demand slowdown.",
      "targetMetric": "Daily Run-Rate ($33.19M-$33.31M/day)"
    },
    {
      "title": "Audit Category & Price-Tier Drivers",
      "description": "Identify which of the 11 product categories and 4 SKU price brackets generate the largest revenue share and highest per-SKU productivity.",
      "targetMetric": "Revenue Share & Revenue per SKU"
    },
    {
      "title": "Test Promotional Discount Elasticity",
      "description": "Determine whether 10% and 20% discount tiers increase average basket quantities or simply erode AOV and realized net revenue.",
      "targetMetric": "Avg Units/Txn & Effective Discount Rate"
    },
    {
      "title": "Segment Customers, Staff & Cities",
      "description": "Quantify spending concentration across customer quartiles (NTILE 4), 23 sales personnel, and 96 active cities for targeted upselling.",
      "targetMetric": "Q1-Q4 Revenue Share & Segment AOV"
    }
  ],
  "dataAnalyticsDatasetOverview": {
    "dataSource": "7 Relational Grocery Retail CSV Tables (sales, customers, products, categories, employees, cities, countries)",
    "dataPeriod": "January 1, 2018 - May 9, 2018 (129 Active Calendar Days + 67,526 Undated Transactions)",
    "recordsCount": "6,758,125 Transactions",
    "variablesCount": "41 Raw Columns across 7 Tables",
    "description": "Snowflake retail transaction schema centered on 6,758,125 line-item sales across 98,759 customers, 452 SKUs in 11 categories, 23 sales staff, and 96 U.S. cities."
  },
  "dataAnalyticsDataPreparation": [
    {
      "step": "01",
      "title": "Referential & Uniqueness Profiling",
      "description": "Audited all 7 raw tables via SQL, confirming 0 duplicate primary keys, 0 duplicate TransactionNumbers, and 0 orphan foreign keys.",
      "badge": "Quality Audit"
    },
    {
      "step": "02",
      "title": "Revenue Field Reconstruction",
      "description": "Replaced 100% zeroed raw TotalPrice values with computed gross revenue, discount amount, and net revenue using catalog unit price and discount rate.",
      "badge": "Financial Fix"
    },
    {
      "step": "03",
      "title": "Non-Destructive Date Flagging",
      "description": "Retained 67,526 transactions with NULL SalesDate in clean.fact_sales using has_valid_date boolean flags to isolate time-series without dropping total revenue.",
      "badge": "Completeness"
    },
    {
      "step": "04",
      "title": "Domain & Geography Standardization",
      "description": "Trimmed dimension strings, mapped 'Unknown' product metadata to NULL in clean columns, cast Zipcode to VARCHAR, and standardized US country codes.",
      "badge": "Standardization"
    },
    {
      "step": "05",
      "title": "Feature Engineering & Analytical Cubes",
      "description": "Engineered price_tier, discount_tier, is_perishable, staff tenure, and NTILE(4) spend quartiles, plus materialized analytics cubes for sub-100ms dashboard slicing.",
      "badge": "Feature Cube"
    }
  ],
  "analyticalMethodology": {
    "summary": "A non-destructive three-layer SQL pipeline (raw, clean, analytics) in DuckDB reconciled all 6,758,125 transactions. Descriptive quantiles, Pearson correlations, daily run-rate normalization across 129 active days, and NTILE(4) customer spend quartiles isolated revenue drivers without unverified causal claims.",
    "methods": [
      {
        "name": "Three-Layer Snowflake Modeling",
        "description": "Separated raw CSV ingestion, cleaned star dimensions/fact tables, and pre-aggregated analytics views with 100% row reconciliation.",
        "badge": "Data Modeling"
      },
      {
        "name": "Daily Run-Rate Normalization",
        "description": "Divided monthly Net Revenue by distinct active calendar days (31, 28, 31, 30, and 9 days) to eliminate partial-month distortion in May 2018.",
        "badge": "Time Series"
      },
      {
        "name": "Pearson Correlation & Quantile EDA",
        "description": "Computed univariate quantiles and Pearson r coefficients across unit price, discount rate, quantity, and net revenue for 6.76M orders.",
        "badge": "Statistical EDA"
      },
      {
        "name": "NTILE(4) Spend Quartile Segmentation",
        "description": "Partitioned all 98,759 active customers into four equal spend quartiles using SQL window functions to compare AOV versus order frequency.",
        "badge": "Segmentation"
      }
    ]
  },
  "analysisWorkflow": {
    "summary": "End-to-end 10-stage analytical workflow from business framing and raw SQL ingestion to pre-aggregated DuckDB cubes, Next.js dashboard, and executive presentation.",
    "steps": [
      {
        "stepNumber": "01",
        "phase": "Business Framing",
        "title": "Business Understanding",
        "description": "Defined commercial problem statements, five analytical questions, KPI formulas, and revenue reconstruction assumptions."
      },
      {
        "stepNumber": "02",
        "phase": "Schema Discovery",
        "title": "Data Understanding & Inspection",
        "description": "Loaded 7 CSV files into DuckDB raw schema and mapped the 6.76M-row snowflake schema and 129-day active coverage."
      },
      {
        "stepNumber": "03",
        "phase": "Quality Audit",
        "title": "Data Profiling & Quality Assessment",
        "description": "Verified 0 orphan FKs and 0 duplicates while surfacing 100% zeroed TotalPrice, 1.00% missing dates, and country code mismatch."
      },
      {
        "stepNumber": "04",
        "phase": "Data Hygiene",
        "title": "Data Cleaning",
        "description": "Applied non-destructive cleaning, revenue recalculation, NULL date flagging, string trimming, and standardized US geographic codes."
      },
      {
        "stepNumber": "05",
        "phase": "Feature Modeling",
        "title": "Data Transformation & Preparation",
        "description": "Built clean.fact_sales, engineered price/discount tiers, materialized analytics cubes, and reconciled $4.33B Net Revenue."
      },
      {
        "stepNumber": "06",
        "phase": "Pattern Discovery",
        "title": "Exploratory Data Analysis",
        "description": "Profiled uniform quantity distribution (mean 13.00), right-skewed AOV ($641.07), hourly uniformity, and zero price/discount correlation."
      },
      {
        "stepNumber": "07",
        "phase": "Deep-Dive SQL",
        "title": "Statistical & Commercial Analysis",
        "description": "Executed CTEs and window functions across 11 categories, 452 SKUs, 23 employees, 96 cities, and 4 customer spend quartiles."
      },
      {
        "stepNumber": "08",
        "phase": "BI Engineering",
        "title": "Interactive Dashboard Visualization",
        "description": "Built and QA-verified a dark-mode Next.js + Recharts dashboard backed by DuckDB with synchronized multi-dimensional filters."
      },
      {
        "stepNumber": "09",
        "phase": "Strategic Synthesis",
        "title": "Insight Generation & Interpretation",
        "description": "Synthesized quantitative evidence into prioritized P1-P3 recommendations covering conditional promos, POS fixes, and upselling."
      },
      {
        "stepNumber": "10",
        "phase": "Executive Delivery",
        "title": "Reporting & Business Presentation",
        "description": "Delivered a 15-slide executive presentation deck in PPTX and PDF formats alongside full documentation."
      }
    ]
  },
  "dataAnalyticsPresentationSlides": [
    {
      "slideNumber": 1,
      "title": "Executive Cover: Grocery Sales & Revenue Performance Analysis",
      "imageUrl": "/images/projects/grocery_sales_revenue_performance/slide01.webp"
    },
    {
      "slideNumber": 2,
      "title": "Executive Summary: $4.33B Net Revenue & Discount Leakage",
      "imageUrl": "/images/projects/grocery_sales_revenue_performance/slide02.webp"
    },
    {
      "slideNumber": 3,
      "title": "Business Context & Problem Statement Across 96 Cities",
      "imageUrl": "/images/projects/grocery_sales_revenue_performance/slide03.webp"
    },
    {
      "slideNumber": 4,
      "title": "Business Objectives & Five Core Analytical Questions",
      "imageUrl": "/images/projects/grocery_sales_revenue_performance/slide04.webp"
    },
    {
      "slideNumber": 5,
      "title": "Dataset Overview & Snowflake Schema Scope",
      "imageUrl": "/images/projects/grocery_sales_revenue_performance/slide05.webp"
    },
    {
      "slideNumber": 6,
      "title": "Data Quality & Five-Step Preparation Protocol",
      "imageUrl": "/images/projects/grocery_sales_revenue_performance/slide06.webp"
    },
    {
      "slideNumber": 7,
      "title": "Ten-Stage Analytical Methodology & Lineage",
      "imageUrl": "/images/projects/grocery_sales_revenue_performance/slide07.webp"
    },
    {
      "slideNumber": 8,
      "title": "Overall Performance & 129-Day Daily Run-Rate",
      "imageUrl": "/images/projects/grocery_sales_revenue_performance/slide08.webp"
    },
    {
      "slideNumber": 9,
      "title": "Key Findings I: The Discount Paradox (0%, 10%, 20%)",
      "imageUrl": "/images/projects/grocery_sales_revenue_performance/slide09.webp"
    },
    {
      "slideNumber": 10,
      "title": "Key Findings II: Category & High Price Tier Matrix",
      "imageUrl": "/images/projects/grocery_sales_revenue_performance/slide10.webp"
    },
    {
      "slideNumber": 11,
      "title": "Key Findings III: Customer Quartiles, Staff & Cities",
      "imageUrl": "/images/projects/grocery_sales_revenue_performance/slide11.webp"
    },
    {
      "slideNumber": 12,
      "title": "Business Insights & Observational Caveats",
      "imageUrl": "/images/projects/grocery_sales_revenue_performance/slide12.webp"
    },
    {
      "slideNumber": 13,
      "title": "Business Recommendations & P1-P3 Action Plan",
      "imageUrl": "/images/projects/grocery_sales_revenue_performance/slide13.webp"
    },
    {
      "slideNumber": 14,
      "title": "Conclusion & 90-Day Implementation Roadmap",
      "imageUrl": "/images/projects/grocery_sales_revenue_performance/slide14.webp"
    },
    {
      "slideNumber": 15,
      "title": "Appendix: KPI Definitions & Financial Reconciliation",
      "imageUrl": "/images/projects/grocery_sales_revenue_performance/slide15.webp"
    }
  ],
  "dataAnalyticsKeyFindings": [
    {
      "metricValue": "$4.33B",
      "metricLabel": "Realized Net Revenue",
      "title": "High-Throughput Commercial Base Across 6.76M Orders",
      "description": "Reconstructed sales total $4,332,446,326.82 Net Revenue ($4.47B Gross minus $133.81M discounts) across 87.88M units and an Average Order Value of $641.07.",
      "impactTag": "Revenue Scale"
    },
    {
      "metricValue": "$133.81M",
      "metricLabel": "Discount Cost Leakage",
      "title": "Promotional Discount Paradox with Zero Volume Lift",
      "description": "Transactions at 0%, 10%, and 20% discounts average an identical 13.00-13.02 units (r = +0.0002), while 20% discounts drain $89.03M and cut AOV from $660.87 to $528.31.",
      "impactTag": "Margin Leakage"
    },
    {
      "metricValue": "76.74%",
      "metricLabel": "Revenue from >= $50 SKUs",
      "title": "Price-Tier Mix Drives SKU & Category Productivity",
      "description": "Premium (>=$75) and Mid-High ($50-$74.99) SKUs generate 76.74% of Net Revenue, while Grain achieves the top yield at $11.57M/SKU and $775.10 AOV.",
      "impactTag": "Pricing Mix"
    },
    {
      "metricValue": "44.12%",
      "metricLabel": "Top-Quartile Spend Share",
      "title": "Customer Value Driven by 6x AOV Gap Over Frequency",
      "description": "Top 25% customers (Q1) deliver $1,911.28M at a $1,089.05 AOV versus Q4's $181.12 AOV, despite nearly identical order frequency (71.5 vs 67.3 transactions).",
      "impactTag": "Customer Value"
    },
    {
      "metricValue": "$33.25M",
      "metricLabel": "Daily Net Run-Rate",
      "title": "Consistent Daily Velocity Across 129 Active Days",
      "description": "Daily Net Revenue held steady at $33.19M-$33.31M/day from January through May 9, confirming May's $299.83M total reflects 9 active days rather than demand decline.",
      "impactTag": "Trend Stability"
    }
  ],
  "recommendationsAndConclusion": {
    "recommendations": [
      {
        "title": "Convert Flat 20% Discounts into Conditional Promotions",
        "action": "Replace unconditional 10%-20% markdowns with minimum-quantity thresholds (>=16 units) or Confections-Grain/Dairy bundles via a 5-10 city A/B pilot targeting <2.5% effective discount rate.",
        "priority": "HIGH"
      },
      {
        "title": "Remediate POS TotalPrice & SalesDate Capture",
        "action": "Fix point-of-sale ETL integration to auto-populate TotalPrice and enforce non-null transaction timestamps, eliminating 100% zeroed totals and 67,526 undated records.",
        "priority": "HIGH"
      },
      {
        "title": "Deploy Price-Tier Upselling to Q2 & Q3 Customers",
        "action": "Target 49,380 active Q2-Q3 customers (~67.5 transactions/period) with Mid-High and Premium add-on recommendations in Grain, Dairy, and Snails to lift basket AOV.",
        "priority": "MEDIUM"
      },
      {
        "title": "Audit Budget-Tier SKUs Using Product COGS Data",
        "action": "Combine catalog pricing with supplier COGS to evaluate the 111 Budget (<$25) SKUs (5.84% revenue share) for strategic bundling or shelf rationalization.",
        "priority": "STRATEGIC"
      }
    ],
    "conclusion": "The grocery network sustains a stable $33.25M daily run-rate and $4.33B net revenue across 129 active days, yet flat 10%-20% discounts waste $133.81M without raising basket units. Shifting toward threshold-based promotions, POS data fixes, and Q2-Q3 price-tier upselling offers the highest commercial upside."
  },
  "dataAnalyticsSupportingFiles": [
    {
      "name": "01. Business Understanding.md",
      "format": "MD"
    },
    {
      "name": "02. Data Understanding.md",
      "format": "MD"
    },
    {
      "name": "03. Data Profiling & Quality Assessment.md",
      "format": "MD"
    },
    {
      "name": "04. Data Cleaning.md",
      "format": "MD"
    },
    {
      "name": "05. Data Transformation.md",
      "format": "MD"
    },
    {
      "name": "06. Exploratory Data Analysis.md",
      "format": "MD"
    },
    {
      "name": "07. Data Analysis.md",
      "format": "MD"
    },
    {
      "name": "08. Data Visualization.md",
      "format": "MD"
    },
    {
      "name": "09. Business Insights & Recommendations.md",
      "format": "MD"
    },
    {
      "name": "10. Data Analysis Presentation.md",
      "format": "MD"
    },
    {
      "name": "01_schema.sql",
      "format": "SQL"
    },
    {
      "name": "02_load_data.sql",
      "format": "SQL"
    },
    {
      "name": "03_data_quality.sql",
      "format": "SQL"
    },
    {
      "name": "04_cleaning_transformation.sql",
      "format": "SQL"
    },
    {
      "name": "05_eda.sql",
      "format": "SQL"
    },
    {
      "name": "06_analysis.sql",
      "format": "SQL"
    },
    {
      "name": "07_views.sql",
      "format": "SQL"
    },
    {
      "name": "run_sql.py",
      "format": "PY"
    },
    {
      "name": "dashboard_full-page.png",
      "format": "PNG"
    },
    {
      "name": "Grocery Sales & Revenue Performance Analysis.pptx",
      "format": "PPTX"
    },
    {
      "name": "Grocery Sales & Revenue Performance Analysis.pdf",
      "format": "PDF"
    },
    {
      "name": "clean_products.csv",
      "format": "CSV"
    },
    {
      "name": "clean_employees.csv",
      "format": "CSV"
    },
    {
      "name": "clean_geography.csv",
      "format": "CSV"
    }
  ]
}
```
