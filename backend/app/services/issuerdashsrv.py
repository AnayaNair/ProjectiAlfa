from fastapi import APIRouter
from fastapi.responses import JSONResponse
import psycopg2
import os
from app.config import connfile

def cp_volume_over_time():
    cur = connfile.connectdb()

    sql = """
        SELECT 
            TO_CHAR(cpissuedate, 'YYYY-MM') AS month,
            SUM(cpamount) AS total_volume
        FROM issuance
        GROUP BY TO_CHAR(cpissuedate, 'YYYY-MM')
        ORDER BY month;
    """
    cur.execute(sql)
    rows = cur.fetchall()
    cur.close()

    labels = [r[0] for r in rows]
    volumes = [float(r[1]) for r in rows]

    return JSONResponse(
        status_code=200,
        content={
            "labels": labels,
            "datasets": [
                {
                    "label": "CP Volume",
                    "data": volumes,
                }
            ],
        },
    )

def cp_subscriptions_trend():
    cur = connfile.connectdb()

    sql = """
            SELECT 
                TO_CHAR(invsubdate, 'YYYY-MM') AS month,
                SUM(REPLACE(REPLACE(invsubscriptionamt, '$', ''), ',', '')::NUMERIC) AS total_subs
            FROM investorsub a
            JOIN issuance b ON a.cpid = b.cpid
            WHERE b.cpstatus = 'Subscription'
            GROUP BY TO_CHAR(invsubdate, 'YYYY-MM')
            ORDER BY month;
        """
    cur.execute(sql)
    rows = cur.fetchall()
    cur.close()

    labels = [r[0] for r in rows]
    values = [float(r[1]) for r in rows]

    # ⚠️ ReportsLineChart expects { labels: [], datasets: { label, data } }
    return JSONResponse(
        status_code=200,
        content={
            "labels": labels,
            "datasets": {
                "label": "Subscriptions",
                "data": values
            }
        },
    )

def cp_upcoming_maturities():
    cur = connfile.connectdb()

    sql = """
        SELECT 
            TO_CHAR(cpmaturitydate, 'YYYY-MM-DD') AS maturity_date,
            SUM(cpamount) AS total_maturity
        FROM issuance
        WHERE cpmaturitydate BETWEEN NOW() + INTERVAL '30 days' AND NOW() + INTERVAL '90 days'
        GROUP BY TO_CHAR(cpmaturitydate, 'YYYY-MM-DD')
        ORDER BY maturity_date;
    """
    cur.execute(sql)
    rows = cur.fetchall()
    cur.close()

    labels = [r[0] for r in rows]        # Dates
    values = [float(r[1]) for r in rows] # Total CP amounts

    return JSONResponse(
        status_code=200,
        content={
            "labels": labels,
            "datasets": {
                "label": "Maturities",
                "data": values
            }
        },
    )

# reports_router.py
from fastapi.responses import JSONResponse

def cp_total_issued():
    """
    API to fetch the total number of CPs issued,
    and calculate percentage change from previous month.
    """
    cur = connfile.connectdb()

    # 1. Get total count of all CPs issued
    sql_total = """
        SELECT COUNT(*) 
        FROM issuance
        WHERE cpstatus = 'Issuance';
    """
    cur.execute(sql_total)
    total_row = cur.fetchone()
    total_count = total_row[0] if total_row else 0

    # 2. Get count of CPs issued this month
    sql_current_month = """
        SELECT COUNT(*)
        FROM issuance
        WHERE cpstatus = 'Issuance'
          AND DATE_TRUNC('month', cpissuedate) = DATE_TRUNC('month', CURRENT_DATE);
    """
    cur.execute(sql_current_month)
    current_row = cur.fetchone()
    current_month_count = current_row[0] if current_row else 0

    # 3. Get count of CPs issued last month
    sql_previous_month = """
        SELECT COUNT(*)
        FROM issuance
        WHERE cpstatus = 'Issuance'
          AND DATE_TRUNC('month', cpissuedate) = DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month');
    """
    cur.execute(sql_previous_month)
    prev_row = cur.fetchone()
    prev_month_count = prev_row[0] if prev_row else 0

    cur.close()

    # 4. Calculate percentage change
    if prev_month_count == 0 and current_month_count > 0:
        percentage_change = 100.0
    elif prev_month_count == 0 and current_month_count == 0:
        percentage_change = 0.0
    else:
        percentage_change = ((current_month_count - prev_month_count) / prev_month_count) * 100

    amount_str = f"{percentage_change:+.2f}%"  # e.g. +15.50% or -8.33%

    # 5. Build response
    return JSONResponse(
        status_code=200,
        content={
            "count": total_count,
            "percentage": {
                "color": "success" if percentage_change >= 0 else "error",
                "amount": amount_str,
                "label": "vs last month",
            }
        }
    )

def get_total_cp_value():
    """
    API to return total CP outstanding value with percentage change.
    For now static, later connect to DB/analytics.
    """
    try:
        total_value = 45200000000  # ₹45.2B (example)
        percentage_change = 12.0   # +12%
        label = "cumulative value"

        return JSONResponse(
            status_code=200,
            content={
                "total_value": total_value,
                "percentage_change": percentage_change,
                "label": label
            }
        )
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})

def cp_maturing_this_month():
        """
        API to fetch the number of CPs maturing this month
        and their total redemption value.
        """
        cur = connfile.connectdb()

        # 1. Count of CPs maturing this month
        sql_count = """
            SELECT COUNT(*)
            FROM issuance
            WHERE cpstatus = 'Issuance'
              AND DATE_TRUNC('month', cpmaturitydate) = DATE_TRUNC('month', CURRENT_DATE);
        """
        cur.execute(sql_count)
        row_count = cur.fetchone()
        total_count = row_count[0] if row_count else 0

        # 2. Total redemption value
        sql_value = """
            SELECT COALESCE(SUM(cpamount), 0)
            FROM issuance
            WHERE cpstatus = 'Issuance'
              AND DATE_TRUNC('month', cpmaturitydate) = DATE_TRUNC('month', CURRENT_DATE);
        """
        cur.execute(sql_value)
        row_value = cur.fetchone()
        total_value = float(row_value[0]) if row_value else 0.0

        cur.close()

        # Format value in Crores
        formatted_value = f"₹{(total_value / 1e7):,.1f} Cr"

        return JSONResponse(
            status_code=200,
            content={
                "count": total_count,
                "percentage": {
                    "color": "warning",
                    "amount": formatted_value,
                    "label": "redemption value"
                }
            }
        )

def cp_successfully_redeemed():
    """
    API to fetch total number of successfully redeemed CPs
    and calculate redemption rate.
    """
    cur = connfile.connectdb()

    # 1. Total redeemed CPs
    sql_redeemed = """
        SELECT COUNT(*)
        FROM issuance
        WHERE cpstatus = 'Redemption';
    """
    cur.execute(sql_redeemed)
    row_redeemed = cur.fetchone()
    redeemed_count = row_redeemed[0] if row_redeemed else 0

    # 2. Total CPs that have matured (redeemed or defaulted)
    sql_matured = """
        SELECT COUNT(*)
        FROM issuance
        WHERE cpstatus IN ('Redemption', 'Defaulted');
    """
    cur.execute(sql_matured)
    row_matured = cur.fetchone()
    matured_count = row_matured[0] if row_matured else 0

    cur.close()

    # 3. Calculate redemption rate
    redemption_rate = 0.0
    if matured_count > 0:
        redemption_rate = (redeemed_count / matured_count) * 100

    formatted_rate = f"{redemption_rate:.1f}%"  # e.g. "98.2%"

    return JSONResponse(
        status_code=200,
        content={
            "count": redeemed_count,
            "percentage": {
                "color": "success",
                "amount": formatted_rate,
                "label": "redemption rate"
            }
        }
    )

def cp_by_status():
    """
    API to fetch breakdown of CPs by their status with chart-ready format.
    """
    cur = connfile.connectdb()

    sql = """
        SELECT cpstatus, COUNT(*) 
        FROM issuance
        GROUP BY cpstatus
        ORDER BY cpstatus;
    """
    cur.execute(sql)
    rows = cur.fetchall()
    cur.close()

    labels = [r[0] for r in rows]
    values = [r[1] for r in rows]

    return JSONResponse(
        status_code=200,
        content={
            "labels": labels,
            "datasets": [
                {
                    "label": "CPs by Status",
                    "color": "success",   # 🔹 must be in dataset, not outside
                    "data": values,
                }
            ]
        }
    )


def cp_timeline_analysis():
    cur = connfile.connectdb()

    sql = """
    WITH issuance_data AS (
        SELECT 
            TO_CHAR(cpissuedate, 'YYYY-MM') AS month,
            SUM(cpamount) AS total_issuance
        FROM issuance
        WHERE cpstatus = 'Issuance'
        GROUP BY TO_CHAR(cpissuedate, 'YYYY-MM')
    ),
    maturity_data AS (
        SELECT 
            TO_CHAR(cpmaturitydate, 'YYYY-MM') AS month,
            SUM(cpamount) AS total_maturity
        FROM issuance
        WHERE cpstatus = 'Issuance'
        GROUP BY TO_CHAR(cpmaturitydate, 'YYYY-MM')
    ),
    redemption_data AS (
        SELECT 
            TO_CHAR(reddate, 'YYYY-MM') AS month,
            SUM(redfinamount) AS total_redeemed
        FROM redemption
        WHERE redstatus = 'Redeemed'
        GROUP BY TO_CHAR(reddate, 'YYYY-MM')
    ),
    combined AS (
        SELECT 
            COALESCE(i.month, m.month, r.month) AS month,
            COALESCE(i.total_issuance, 0) AS issuance,
            COALESCE(m.total_maturity, 0) AS maturity,
            COALESCE(r.total_redeemed, 0) AS redeemed
        FROM issuance_data i
        FULL OUTER JOIN maturity_data m ON i.month = m.month
        FULL OUTER JOIN redemption_data r ON COALESCE(i.month, m.month) = r.month
    )
    SELECT 
        month,
        issuance,
        maturity,
        redeemed,
        SUM(issuance - redeemed) OVER (ORDER BY month) AS outstanding
    FROM combined
    ORDER BY month;
    """

    cur.execute(sql)
    rows = cur.fetchall()
    cur.close()

    labels = [r[0] for r in rows]
    issuance = [float(r[1]) for r in rows]
    maturity = [float(r[2]) for r in rows]
    outstanding = [float(r[4]) for r in rows]

    return JSONResponse(
        status_code=200,
        content={
            "labels": labels,
            "datasets": [
                {"label": "Issuance", "type": "bar", "color": "warning", "data": issuance},
                {"label": "Maturity", "type": "bar", "color": "success", "data": maturity},
                {"label": "Outstanding", "type": "line", "color": "primary", "data": outstanding},
            ],
        },
    )


def cp_by_industry_sector():
    # conn = connectdb()
    cursor = connfile.connectdb()

    query = """
    SELECT 
        o.coresector AS sector,
        SUM(CAST(REPLACE(REPLACE(a.invsubscriptionamt, '$', ''), ',', '') AS NUMERIC)) AS total_value
    FROM investorsub a
    JOIN issuance b ON a.cpid = b.cpid
    JOIN organization o ON a.invid = o.orgid
    WHERE b.cpstatus = 'Subscription'
    GROUP BY o.coresector
    ORDER BY total_value DESC;
    """
    cursor.execute(query)
    rows = cursor.fetchall()

    labels = [row[0] for row in rows]
    data = [float(row[1]) for row in rows]

    # pick some fixed colors (or cycle dynamically)
    colors = ["success", "primary", "dark", "warning", "error"]

    chart_data = {
        "labels": labels,
        "datasets": {
            "label": "Subscribed CP Value by Sector",
            "backgroundColors": colors[:len(labels)],  # truncate if fewer labels
            "data": data,
        },
    }

    return chart_data

def maturity_distribution():
    """
    Returns CP distribution by maturity buckets (7, 30, 90, 180 days).
    """

    cur = connfile.connectdb()
    query = """
        SELECT
            CASE
                WHEN cptenure <= 7 THEN '7-day'
                WHEN cptenure <= 30 THEN '30-day'
                WHEN cptenure <= 90 THEN '90-day'
                WHEN cptenure <= 180 THEN '180-day'
                ELSE 'Above 180-day'
            END AS maturity_bucket,
            COUNT(*) AS count
        FROM issuance
        WHERE cpstatus = 'Issuance'
        GROUP BY maturity_bucket
        ORDER BY count DESC;
    """
    cur.execute(query)
    rows = cur.fetchall()
    cur.close()


    labels = [row[0] for row in rows]
    data = [row[1] for row in rows]

    return JSONResponse(
        content={
            "labels": labels,
            "datasets": {
                "label": "Maturity Distribution",
                "backgroundColors": ["warning", "info", "success", "error", "primary"],
                "data": data,
            },
        }
    )

def cp_risk_assessment():
    """
    Returns radar chart data for CP risk assessment
    (Credit Rating, Liquidity Risk, Default Risk).
    """
    cur = connfile.connectdb()

    # Credit rating -> numeric score (AAA=1, D=10)
    rating_map = {
        "AAA": 1, "AA": 2, "A": 3, "BBB": 4, "BB": 5,
        "B": 6, "CCC": 7, "CC": 8, "C": 9, "D": 10
    }

    cur.execute("""
        SELECT isscreditrating, COUNT(*) 
        FROM issuance
        WHERE cpstatus='Issuance'
        GROUP BY isscreditrating
    """)
    ratings = cur.fetchall()

    total_count = sum([r[1] for r in ratings]) or 1
    credit_score = sum([rating_map.get(r[0], 7) * r[1] for r in ratings]) / total_count

    # Liquidity risk: avg tenure scaled to 1–10
    cur.execute("SELECT AVG(cptenure) FROM issuance WHERE cpstatus='Issuance'")
    avg_tenure = cur.fetchone()[0] or 0
    liquidity_score = min(10, max(1, avg_tenure / 30))  # normalize

    # Default risk: % of defaulted redemptions
    cur.execute("SELECT COUNT(*) FROM redemption")
    total_reds = cur.fetchone()[0] or 1
    cur.execute("SELECT COUNT(*) FROM redemption WHERE redstatus='Defaulted'")
    defaulted = cur.fetchone()[0] or 0
    default_score = round((defaulted / total_reds) * 10, 2)

    cur.close()


    labels = ["Credit Rating", "Liquidity Risk", "Default Risk"]
    data = [round(credit_score, 2), round(liquidity_score, 2), round(default_score, 2)]

    return JSONResponse(
        content={
            "labels": labels,
            "datasets": [
                {
                    "label": "Risk Metrics",
                    "color": "error",
                    "data": data,
                }
            ],
        }
    )

def cp_performance_region_sector():
    query = """
        SELECT 
            o.country AS region,
            o.coresector AS sector,
            COUNT(b.cpid) AS total_issues,
            SUM(CAST(REPLACE(REPLACE(a.invsubscriptionamt, '$', ''), ',', '') AS NUMERIC)) AS total_value
        FROM investorsub a
        JOIN issuance b ON a.cpid = b.cpid
        JOIN organization o ON a.invid = o.orgid
        WHERE b.cpstatus = 'Subscription'
        GROUP BY o.country, o.coresector
        ORDER BY total_value DESC;
    """
    try:
        cur = connfile.connectdb()
        cur.execute(query)
        rows = cur.fetchall()
        cur.close()


        data = [
            {
                "region": row[0],
                "sector": row[1],
                "total_issues": row[2],
                "total_value": float(row[3]) if row[3] else 0.0,
            }
            for row in rows
        ]

        return JSONResponse(status_code=200, content=data)

    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})