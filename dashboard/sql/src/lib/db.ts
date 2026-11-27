import { spawn } from "node:child_process";
import path from "node:path";

const PROJECT_ROOT = path.resolve(process.cwd(), "..", "..");
const DB_PATH = path.join(PROJECT_ROOT, "dataset", "grocery_sales.duckdb");

const PYTHON_QUERY_SCRIPT = `
import json, sys, duckdb

payload = json.loads(sys.stdin.read())
db_path = payload["db_path"]
filters = payload.get("filters", {})

month = filters.get("month", "all")
category = filters.get("category", "all")
discount = filters.get("discount", "all")
price_tier = filters.get("priceTier", "all")

con = duckdb.connect(db_path, read_only=True)

where_clauses = ["1=1"]
params = []

if month != "all":
    where_clauses.append("sales_year_month = ?")
    params.append(month)
if category != "all":
    where_clauses.append("category_name = ?")
    params.append(category)
if discount != "all":
    where_clauses.append("discount_tier = ?")
    params.append(discount)
if price_tier != "all":
    where_clauses.append("price_tier = ?")
    params.append(price_tier)

where_sql = " AND ".join(where_clauses)

kpi_row = con.execute(f"""
    SELECT
        COALESCE(SUM(txn_count), 0) AS total_transactions,
        COALESCE(SUM(txn_count) FILTER (WHERE has_valid_date), 0) AS dated_transactions,
        COALESCE(SUM(txn_count) FILTER (WHERE NOT has_valid_date), 0) AS undated_transactions,
        COALESCE(SUM(total_units), 0) AS total_units_sold,
        ROUND(COALESCE(SUM(gross_revenue), 0), 2) AS total_gross_revenue,
        ROUND(COALESCE(SUM(discount_amount), 0), 2) AS total_discount_cost,
        ROUND(COALESCE(SUM(net_revenue), 0), 2) AS total_net_revenue,
        ROUND(COALESCE(100.0 * SUM(discount_amount) / NULLIF(SUM(gross_revenue), 0), 0), 2) AS effective_discount_pct,
        ROUND(COALESCE(SUM(net_revenue) / NULLIF(SUM(txn_count), 0), 0), 2) AS avg_order_value,
        ROUND(COALESCE(SUM(total_units) * 1.0 / NULLIF(SUM(txn_count), 0), 0), 2) AS avg_units_per_txn
    FROM analytics.agg_dashboard_slice
    WHERE {where_sql}
""", params).fetchdf().to_dict(orient="records")[0]

trend_clauses = ["has_valid_date"]
trend_params = []
if category != "all":
    trend_clauses.append("category_name = ?")
    trend_params.append(category)
if discount != "all":
    trend_clauses.append("discount_tier = ?")
    trend_params.append(discount)
if price_tier != "all":
    trend_clauses.append("price_tier = ?")
    trend_params.append(price_tier)
trend_where = " AND ".join(trend_clauses)

monthly = con.execute(f"""
    WITH m_days AS (
        SELECT sales_year_month, COUNT(DISTINCT sales_date) AS active_days
        FROM analytics.agg_daily_trend
        GROUP BY 1
    )
    SELECT
        s.sales_year_month,
        d.active_days,
        SUM(s.txn_count) AS txn_count,
        SUM(s.total_units) AS total_units,
        ROUND(SUM(s.gross_revenue), 2) AS gross_revenue,
        ROUND(SUM(s.discount_amount), 2) AS discount_amount,
        ROUND(SUM(s.net_revenue), 2) AS net_revenue,
        ROUND(SUM(s.net_revenue) / NULLIF(d.active_days, 0), 2) AS daily_avg_net_revenue,
        ROUND(SUM(s.net_revenue) / NULLIF(SUM(s.txn_count), 0), 2) AS avg_order_value
    FROM analytics.agg_dashboard_slice s
    INNER JOIN m_days d ON s.sales_year_month = d.sales_year_month
    WHERE {trend_where}
    GROUP BY s.sales_year_month, d.active_days
    ORDER BY s.sales_year_month
""", trend_params).fetchdf().to_dict(orient="records")

categories = con.execute(f"""
    SELECT
        category_name,
        SUM(txn_count) AS txn_count,
        SUM(total_units) AS total_units,
        ROUND(SUM(gross_revenue), 2) AS gross_revenue,
        ROUND(SUM(discount_amount), 2) AS discount_amount,
        ROUND(SUM(net_revenue), 2) AS net_revenue,
        ROUND(100.0 * SUM(net_revenue) / NULLIF(SUM(SUM(net_revenue)) OVER (), 0), 2) AS revenue_share_pct,
        ROUND(SUM(net_revenue) / NULLIF(SUM(txn_count), 0), 2) AS avg_order_value
    FROM analytics.agg_dashboard_slice
    WHERE {where_sql}
    GROUP BY category_name
    ORDER BY net_revenue DESC
""", params).fetchdf().to_dict(orient="records")

price_tiers = con.execute(f"""
    SELECT
        price_tier,
        SUM(txn_count) AS txn_count,
        SUM(total_units) AS total_units,
        ROUND(SUM(net_revenue), 2) AS net_revenue,
        ROUND(100.0 * SUM(net_revenue) / NULLIF(SUM(SUM(net_revenue)) OVER (), 0), 2) AS revenue_share_pct,
        ROUND(SUM(net_revenue) / NULLIF(SUM(txn_count), 0), 2) AS avg_order_value
    FROM analytics.agg_dashboard_slice
    WHERE {where_sql}
    GROUP BY price_tier
    ORDER BY net_revenue DESC
""", params).fetchdf().to_dict(orient="records")

discounts = con.execute(f"""
    SELECT
        discount_tier,
        discount_rate,
        SUM(txn_count) AS txn_count,
        ROUND(100.0 * SUM(txn_count) / NULLIF(SUM(SUM(txn_count)) OVER (), 0), 2) AS txn_share_pct,
        ROUND(SUM(total_units) * 1.0 / NULLIF(SUM(txn_count), 0), 2) AS avg_qty,
        ROUND(SUM(gross_revenue), 2) AS gross_revenue,
        ROUND(SUM(discount_amount), 2) AS discount_amount,
        ROUND(SUM(net_revenue), 2) AS net_revenue,
        ROUND(SUM(net_revenue) / NULLIF(SUM(txn_count), 0), 2) AS avg_order_value
    FROM analytics.agg_dashboard_slice
    WHERE {where_sql}
    GROUP BY discount_tier, discount_rate
    ORDER BY discount_rate
""", params).fetchdf().to_dict(orient="records")

employees = con.execute(f"""
    SELECT
        e.employee_id,
        e.employee_name,
        e.base_city,
        e.tenure_years,
        SUM(s.txn_count) AS txn_count,
        ROUND(SUM(s.net_revenue), 2) AS net_revenue,
        ROUND(SUM(s.net_revenue) / NULLIF(SUM(s.txn_count), 0), 2) AS avg_order_value,
        ROUND(100.0 * SUM(s.discount_amount) / NULLIF(SUM(s.gross_revenue), 0), 2) AS effective_discount_pct
    FROM analytics.agg_dashboard_slice s
    INNER JOIN analytics.v_employee_performance e ON s.employee_id = e.employee_id
    WHERE {where_sql}
    GROUP BY 1, 2, 3, 4
    ORDER BY net_revenue DESC
""", params).fetchdf().to_dict(orient="records")

prod_clauses = ["1=1"]
prod_params = []
if category != "all":
    prod_clauses.append("category_name = ?")
    prod_params.append(category)
if price_tier != "all":
    prod_clauses.append("price_tier = ?")
    prod_params.append(price_tier)
prod_where = " AND ".join(prod_clauses)

top_products = con.execute(f"""
    SELECT
        product_id, product_name, category_name, product_class, price_tier,
        unit_price, txn_count, total_units, net_revenue, avg_order_value
    FROM analytics.agg_product_performance
    WHERE {prod_where}
    ORDER BY net_revenue DESC
    LIMIT 10
""", prod_params).fetchdf().to_dict(orient="records")

cities = con.execute("""
    SELECT
        city_id, city_name, active_customers, txn_count, net_revenue, avg_order_value
    FROM analytics.v_city_performance
    ORDER BY net_revenue DESC
    LIMIT 10
""").fetchdf().to_dict(orient="records")

customer_segments = con.execute("""
    SELECT
        spend_quartile, customer_segment, customer_count, avg_txns,
        avg_spend, segment_net_revenue, revenue_share_pct, avg_order_value
    FROM analytics.agg_customer_segments
    ORDER BY spend_quartile
""").fetchdf().to_dict(orient="records")

filter_options = {
    "months": [r[0] for r in con.execute("SELECT DISTINCT sales_year_month FROM analytics.agg_dashboard_slice ORDER BY sales_year_month").fetchall()],
    "categories": [r[0] for r in con.execute("SELECT category_name FROM clean.dim_categories ORDER BY category_name").fetchall()],
    "discounts": [r[0] for r in con.execute("SELECT DISTINCT discount_tier FROM analytics.agg_dashboard_slice ORDER BY discount_tier").fetchall()],
    "priceTiers": ["Premium (>= $75)", "Mid-High ($50-$74.99)", "Mid-Low ($25-$49.99)", "Budget (< $25)"]
}

con.close()
print(json.dumps({
    "kpi": kpi_row,
    "monthly": monthly,
    "categories": categories,
    "priceTiers": price_tiers,
    "discounts": discounts,
    "employees": employees,
    "topProducts": top_products,
    "cities": cities,
    "customerSegments": customer_segments,
    "filterOptions": filter_options
}))
`;

export interface DashboardFilters {
  month?: string;
  category?: string;
  discount?: string;
  priceTier?: string;
}

export async function queryDashboardData(filters: DashboardFilters) {
  const payload = JSON.stringify({
    db_path: DB_PATH,
    filters: {
      month: filters.month || "all",
      category: filters.category || "all",
      discount: filters.discount || "all",
      priceTier: filters.priceTier || "all",
    },
  });

  return new Promise((resolve, reject) => {
    const child = spawn("python", ["-c", PYTHON_QUERY_SCRIPT], {
      stdio: ["pipe", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });
    child.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(`Query failed (${code}): ${stderr}`));
      } else {
        try {
          resolve(JSON.parse(stdout));
        } catch (err) {
          reject(err);
        }
      }
    });
    child.stdin.write(payload);
    child.stdin.end();
  });
}
