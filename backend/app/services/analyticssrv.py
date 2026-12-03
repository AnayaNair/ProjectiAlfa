
from app.config import connfile
from datetime import datetime, date, timedelta
from decimal import Decimal
from fastapi.responses import JSONResponse
import psycopg2.extras
import psycopg2

from app.services.reportssrv import parse_float

RATING_TO_SCORE = {
    "AAA": 1,
    "AA": 2,
    "A": 3,
    "BBB": 4,
    "BB": 5,
    "B": 6,
    "CCC": 7,
}

def convert(value):
    if isinstance(value, Decimal):
        return float(value)
    if isinstance(value, timedelta):
        return value.days  # or str(value) if you want output like "182 days"
    return value

def decimal_to_float(obj):
    if isinstance(obj, Decimal):
        return float(obj)
    raise TypeError

def getlastwkissuance():
    analytics =[]
    categories = []
    seriesfinal = []
    series = []
    # now = date.today()
    startDate = datetime.now()
    for i in range(7):
        d = startDate + timedelta(days=i)
        formatted_date = d.strftime('%d/%m/%Y')
        print(formatted_date)
    #     categories.append(str(d.date()))
    #     print(categories)

    today = datetime.now()

    last_7_days = [(today - timedelta(days=i)).strftime('%d/%m/%Y') for i in range(7)]
    #     categories.append(str(d.date()))
    #     print(categories)
    print(last_7_days)
    return analytics

def get_issuancesbckup():
    data = []
    conndb = connfile.connectdb()
    conndb.execute("select * from issuance")
    rows = conndb.fetchall()
    for row in rows:
        print(row)
        data.append(
            {"issid": str(row[0]), "issName": str(row[1]), "issAddress": str(row[2]), "issCity": str(row[3]),
             "issStates": str(row[4]),
             "issCountry": str(row[5]), "issPincode": str(row[6]), "issPhoneno": str(row[7]), "issEmail": str(row[8]),
             "issCreditrating": str(row[9]),
             "issCreditratingAgency": str(row[10]), "issAccountNumber": str(row[11]), "issBankName": str(row[12]),
             "issIfscCode": str(row[13]),
             "cpId": str(row[14]), "cpAmount": str(row[15]), "cpDiscountRate": str(row[16]),
             "cpIssueDate": str(row[17]), "cpMaturityDate": str(row[18]),
             "cpTenure": str(row[19]), "cpCurrency": str(row[20]), "cpIssuancePurpose": str(row[21]),
             "cptotalvalue": str(row[22]),
             "cppaymentfreq": str(row[23]), "cppaymentterms": str(row[24]), "cpStatus": str(row[25])})

    return data


def get_issuances():
    data = []
    conndb = connfile.connectdb()
    conndb.execute("select * from issuance")
    rows = conndb.fetchall()
    for row in rows:

        substatus = "Not Taken"
        redstatus = "Not Taken"
        invid = ""
        invname = ""
        conndb1 = connfile.connectdb()
        sqlquery = "SELECT * FROM investorsub  where trim(cpid) = '" + str.strip(row[14]) + "'"
        print(sqlquery)
        conndb1.execute(sqlquery)
        rowsinvsub = conndb1.fetchall()
        for rowinvsub in rowsinvsub:
            substatus = str(rowinvsub[12])
            invid = str(rowinvsub[0])

        conndborg = connfile.connectdb()
        sqlquery = "SELECT * FROM organization where orgid =  '" + str.strip(invid) + "'"
        print(sqlquery)
        conndborg.execute(sqlquery)
        rowsorg = conndborg.fetchall()
        for roworg in rowsorg:
            invname = str(roworg[0])

        conndb2 = connfile.connectdb()
        sqlquery1 = "SELECT * FROM redemption  where trim(cpid) = '" + str.strip(row[14]) + "'"
        print(sqlquery1)
        conndb2.execute(sqlquery1)
        rowsred = conndb2.fetchall()
        for rowred in rowsred:
            redstatus = str(rowred[4])

        data.append(
            {"issid": str(row[0]), "issName": row[1], "issAddress": row[2], "issCity": row[3], "issStates": row[4],
             "issCountry": row[5], "issPincode": str(row[6]), "issPhoneno": str(row[7]), "issEmail": row[8],
             "issCreditrating": row[9],
             "issCreditratingAgency": row[10], "issAccountNumber": str(row[11]), "issBankName": row[12],
             "issIfscCode": row[13], "invname": invname,
             "cpId": str(row[14]), "cpAmount": str(row[15]), "cpDiscountRate": str(row[16]),
             "cpIssueDate": str(row[17]),
             "cpMaturityDate": str(row[18]),
             "cpTenure": str(row[19]), "cpCurrency": row[20], "cpIssuancePurpose": row[21],
             "cptotalvalue": str(row[22]),
             "cppaymentfreq": row[23], "cppaymentterms": row[24], "cpstatus": row[25], "substatus": substatus,
             "redstatus": redstatus})

    return data


def orgs_by_country(country=None):

    cur = None
    conn = None
    try:
        conn = connfile.connectdb1()
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)

        if country:
            # 🔹 Detailed list of orgs in a given country
            cur.execute("""
                SELECT *
                FROM organization
                WHERE country = %s
                ORDER BY orgname
            """, (country,))
            rows = cur.fetchall()
            return {"type": "detail", "data": rows}
        else:
            # 🔹 Aggregated counts for pie chart
            cur.execute("""
                SELECT country, COUNT(*) AS count
                FROM organization
                GROUP BY country
                ORDER BY count DESC
            """)
            rows = cur.fetchall()
            return {"type": "summary", "data": rows}

    except Exception as e:
        print(f"Error fetching organization(s): {e}")
        return {"type": "error", "data": []}
    finally:
        if cur:
            cur.close()
        if conn:
            conn.close()



def gettotals():
    cur = None
    try:
        cur = connfile.connectdb()  # already cursor, not connection

        data = []

        # 1. Total organizations
        cur.execute("SELECT COUNT(*) FROM organization")
        org_count = cur.fetchone()[0]
        data.append({"label": "Organizations", "value": org_count})

        # 2. Total CP issued
        cur.execute("SELECT COUNT(*) FROM issuance")
        cp_count = cur.fetchone()[0]
        data.append({"label": "CP", "value": cp_count})

        # 3. Total subscriptions
        cur.execute("SELECT COUNT(*) FROM issuance WHERE cpstatus = 'Subscription'")
        subs_count = cur.fetchone()[0]
        data.append({"label": "Subscription", "value": subs_count})

        # 4. Total redemptions
        cur.execute("SELECT COUNT(*) FROM issuance WHERE cpstatus = 'Redemption'")
        red_count = cur.fetchone()[0]
        data.append({"label": "Redemption", "value": red_count})

        return data

    except Exception as e:
        print(f"Error fetching totals: {e}")
        return []

    finally:
        if cur:
            cur.close()




def last5months_issuance():
    cur = None
    try:
        cur = connfile.connectdb()  # adjust if connectdb returns a connection

        query = """
            SELECT
                TO_CHAR(cpissuedate, 'YYYY-MM') AS month_label,
                COUNT(*) AS issuance_count,
                SUM(cpamount) / 100000.0 AS total_amount_lakhs
            FROM issuance
            WHERE cpstatus = 'Issuance'
              AND cpissuedate >= (CURRENT_DATE - INTERVAL '5 months')
            GROUP BY month_label
            ORDER BY month_label;
        """
        cur.execute(query)
        rows = cur.fetchall()

        result = [
            {
                "month": row[0],
                "issuance_count": row[1],
                "total_amount_lakhs": float(row[2] or 0)
            }
            for row in rows
        ]

        return {"type": "summary", "data": result}

    except Exception as e:
        print(f"Error fetching last 5 months issuance: {e}")
        return {"type": "error", "message": str(e)}

    finally:
        if cur:
            cur.close()


def last5months_subscription():
    cur = connfile.connectdb()
    query = """
        SELECT 
            to_char(invsubdate, 'YYYY-MM') AS month,
            COUNT(*) AS subscription_count,
            SUM(
                REPLACE(REPLACE(invsubscriptionamt, '$', ''), ',', '')::numeric
            ) AS total_amount_lakhs
        FROM investorsub a, issuance b
        WHERE  a.cpid = b.cpid and b.cpstatus = 'Subscription' and invsubdate >= (CURRENT_DATE - INTERVAL '5 months')
        GROUP BY to_char(invsubdate, 'YYYY-MM')
        ORDER BY month;
    """
    cur.execute(query)
    rows = cur.fetchall()

    result = []
    for row in rows:
        # row[0] = month, row[1] = subscription_count, row[2] = total_amount_lakhs
        result.append({
            "month": row[0],
            "subscription_count": int(row[1]),
            "total_amount_lakhs": float(row[2]) if row[2] is not None else 0.0
        })

    cur.close()
    return {"type": "summary", "data": result}



import psycopg2.extras

def last5months_redemption():
    cur = connfile.connectdb()

    query = """
        SELECT 
            to_char(reddate, 'YYYY-MM') AS month,
            COUNT(*) AS redemption_count,
            SUM(redamount::numeric) AS total_amount_lakhs
        FROM redemption
        WHERE reddate >= (CURRENT_DATE - INTERVAL '5 months')
        GROUP BY to_char(reddate, 'YYYY-MM')
        ORDER BY month;
    """
    cur.execute(query)
    rows = cur.fetchall()   # rows are tuples

    result = []
    for row in rows:
        result.append({
            "month": row[0],               # index 0 = month
            "redemption_count": int(row[1]),
            "total_amount_lakhs": float(row[2]) if row[2] else 0.0
        })

    cur.close()

    return {"type": "summary", "data": result}

def portfolio_summary():
    cur = None
    try:
        cur = connfile.connectdb()  # adjust if connectdb returns a connection

        query = """
            SELECT
                c.cpid,
                c.cpissuancepurpose,
                c.cpcurrency,
                c.cpstatus,
                c.cptotalvalue,
                c.cpdiscountrate,
                c.cpissuedate,
                c.cpmaturitydate,
                COALESCE(SUM(i.invsubscriptionamt), 0) AS invested_amount
            FROM commercialpaper c
            LEFT JOIN investorsub i ON c.cpid = i.cpid
            GROUP BY 
                c.cpid, c.cpissuancepurpose, c.cpcurrency, c.cpstatus, 
                c.cptotalvalue, c.cpdiscountrate, c.cpissuedate, c.cpmaturitydate
            ORDER BY c.cpissuedate DESC;
        """
        cur.execute(query)
        rows = cur.fetchall()

        result = [
            {
                "cpid": row[0],
                "purpose": row[1],
                "currency": row[2],
                "status": row[3],
                "totalValue": float(row[4] or 0),
                "discountRate": float(row[5] or 0),
                "issuedate": str(row[6]),
                "maturitydate": str(row[7]),
                "investedAmount": float(row[8] or 0)
            }
            for row in rows
        ]

        return {"type": "portfolio", "data": result}

    except Exception as e:
        print(f"Error fetching portfolio summary: {e}")
        return {"type": "error", "message": str(e)}

    finally:
        if cur:
            cur.close()


def investor_portfolio():
    cur = None
    try:
        cur = connfile.connectdb()

        # Query: sum of CP amounts subscribed per investor
        query = """
            SELECT 
                trim(i.invname),
                SUM(
        CAST(
            REPLACE(REPLACE(i.invsubscriptionamt, '$', ''), ',', '') 
            AS NUMERIC
        )
    )  AS total_cp_value
            FROM investorsub i
            JOIN issuance c ON i.cpid = c.cpid
            WHERE c.cpstatus = 'Subscription'
            GROUP BY i.invname
            ORDER BY total_cp_value DESC;
        """
        cur.execute(query)
        rows = cur.fetchall()

        labels = []
        data = []

        for row in rows:
            labels.append(row[0])
            # Convert Decimal to float for JSON serialization
            data.append(float(row[1]) if isinstance(row[1], Decimal) else row[1])

        chart_data = {
            "labels": labels,
            "datasets": {
                "label": "Investor CP Value",
                "data": data
            }
        }

        return chart_data

    except Exception as e:
        print(f"Error fetching investor portfolio: {e}")
        return {"type": "error", "message": str(e)}
    finally:
        if cur:
            cur.close()

def portfolio_summary():
    cur = None
    try:
        cur = connfile.connectdb()  # adjust if connectdb returns a connection

        query = """
            SELECT
                c.cpid,
                c.cpissuancepurpose,
                c.cpcurrency,
                c.cpstatus,
                c.cptotalvalue,
                c.cpdiscountrate,
                c.cpissuedate,
                c.cpmaturitydate,
                COALESCE(
    SUM(
        CAST(
            REGEXP_REPLACE(i.invsubscriptionamt, '[^0-9\.]', '', 'g') AS NUMERIC
        )
    ), 
    0
) AS invested_amount
            FROM issuance c
            LEFT JOIN investorsub i ON c.cpid = i.cpid
            GROUP BY 
                c.cpid, c.cpissuancepurpose, c.cpcurrency, c.cpstatus, 
                c.cptotalvalue, c.cpdiscountrate, c.cpissuedate, c.cpmaturitydate
            ORDER BY c.cpissuedate DESC;
        """
        cur.execute(query)
        rows = cur.fetchall()

        result = [
            {
                "cpid": row[0],
                "purpose": row[1],
                "currency": row[2],
                "status": row[3],
                "totalValue": float(row[4] or 0),
                "discountRate": float(row[5] or 0),
                "issuedate": str(row[6]),
                "maturitydate": str(row[7]),
                "investedAmount": float(row[8] or 0)
            }
            for row in rows
        ]

        return {"type": "portfolio", "data": result}

    except Exception as e:
        print(f"Error fetching portfolio summary: {e}")
        return {"type": "error", "message": str(e)}

    finally:
        if cur:
            cur.close()




def yield_tracking_cpamount():
    cur = None
    try:
        cur = connfile.connectdb()

        query = """
            SELECT
                TO_CHAR(cpissuedate, 'YYYY-MM') AS month_label,
                SUM(cpamount) / 100000.0 AS total_cpamount_lakhs
            FROM issuance
            WHERE cpamount IS NOT NULL
            GROUP BY month_label
            ORDER BY month_label;
        """
        cur.execute(query)
        rows = cur.fetchall()

        result = {
            "labels": [row[0] for row in rows],  # months
            "datasets": {
                "label": "CP Amount (Lakhs)",
                "data": [float(row[1]) for row in rows]  # values in Lakhs
            }
        }

        return {"type": "yield_tracking", "chart": result}

    except Exception as e:
        print(f"Error fetching yield tracking cpamount: {e}")
        return {"type": "error", "message": str(e)}

    finally:
        if cur:
            cur.close()


def yield_tracking_report(month: str):
    cur = None
    try:
        cur = connfile.connectdb()

        query = """
            SELECT 
                cpid,
                cpissuedate,
                cpmaturitydate,
                cpamount,
                cpdiscountrate,
                cptenure,
                cpcurrency
            FROM issuance
            WHERE TO_CHAR(cpissuedate, 'YYYY-MM') = %s
            ORDER BY cpissuedate DESC;
        """

        cur.execute(query, (month,))
        rows = cur.fetchall()

        result = []
        for row in rows:
            result.append({
                "cpid": row[0],
                "cpissuedate": str(row[1]),
                "cpmaturitydate": str(row[2]),
                "cpamount": float(row[3]),
                "cpdiscountrate": row[4],
                "cptenure": row[5],
                "cpcurrency": row[6],
            })

        return {"month": month, "records": result}

    except Exception as e:
        return {"error": str(e)}

    finally:
        if cur:
            cur.close()


def market_opportunities():
    cur = None
    try:
        cur = connfile.connectdb()

        # Query new CP opportunities by month (status = 'Open' or 'Available')
        query = """
            SELECT
                TO_CHAR(cpissuedate, 'YYYY-MM') AS month_label,
                COUNT(*) AS cp_count,
                SUM(cpamount) / 100000.0 AS total_cp_lakhs
            FROM issuance
            WHERE cpstatus = 'Issuance'
            GROUP BY month_label
            ORDER BY month_label;
        """
        cur.execute(query)
        rows = cur.fetchall()

        # Prepare chart data
        result = {
            "labels": [row[0] for row in rows],  # months
            "datasets": {
                "label": "Total CP Amount (Lakhs)",
                "data": [float(row[2]) for row in rows]  # amount in Lakhs
            }
        }

        return {"type": "market_opportunities", "chart": result}

    except Exception as e:
        print(f"Error fetching market opportunities: {e}")
        return {"type": "error", "message": str(e)}

    finally:
        if cur:
            cur.close()


def market_opportunities_report(month: str):
    cur = None
    try:
        cur = connfile.connectdb()

        query = """
            SELECT 
                cpid,
                cpissuedate,
                cpmaturitydate,
                cpamount,
                cpdiscountrate,
                cptenure,
                cpcurrency,
                cpstatus
            FROM issuance
            WHERE cpstatus = 'Issuance'
            AND TO_CHAR(cpissuedate, 'YYYY-MM') = %s
            ORDER BY cpissuedate DESC;
        """

        cur.execute(query, (month,))
        rows = cur.fetchall()

        result = []
        for row in rows:
            result.append({
                "cpid": row[0],
                "cpissuedate": str(row[1]),
                "cpmaturitydate": str(row[2]),
                "cpamount": float(row[3]),
                "cpdiscountrate": row[4],
                "cptenure": row[5],
                "cpcurrency": row[6],
                "cpstatus": row[7]
            })

        return {"month": month, "records": result}

    except Exception as e:
        return {"error": str(e)}

    finally:
        if cur:
            cur.close()



def total_investments():
    cur = None
    try:
        cur = connfile.connectdb()

        # Total invested amount (clean $ and commas)
        query_total = """
            SELECT SUM(
                CAST(REPLACE(REPLACE(invsubscriptionamt, '$', ''), ',', '') AS NUMERIC)
            ) / 10000000.0 AS total_investments_cr
            FROM investorsub a
            JOIN issuance b ON a.cpid = b.cpid
            WHERE b.cpstatus = 'Subscription';
        """
        cur.execute(query_total)
        total = cur.fetchone()[0] or 0

        query_prev = """
            SELECT SUM(
                CAST(REPLACE(REPLACE(invsubscriptionamt, '$', ''), ',', '') AS NUMERIC)
            ) / 10000000.0 AS prev_total
            FROM investorsub a
            JOIN issuance b ON a.cpid = b.cpid
            WHERE b.cpstatus = 'Subscription'
              AND invsubdate >= (CURRENT_DATE - INTERVAL '1 month')
              AND invsubdate < CURRENT_DATE;
        """
        cur.execute(query_prev)
        prev_total = cur.fetchone()[0] or 0

        # Convert Decimal to float
        total_float = float(total) if isinstance(total, Decimal) else total
        prev_total_float = float(prev_total) if isinstance(prev_total, Decimal) else prev_total

        # Calculate percentage change
        pct_change = ((total_float - prev_total_float) / prev_total_float * 100) if prev_total_float > 0 else 0

        result = {
            "type": "total_investments",
            "total": round(total_float, 2),
            "percentage": {
                "color": "success" if pct_change >= 0 else "error",
                "amount": f"{'+' if pct_change>=0 else ''}{round(pct_change,1)}%",
                "label": "portfolio value"
            }
        }

        return result

    except Exception as e:
        print(f"Error fetching total investments: {e}")
        return {"type": "error", "message": str(e)}

    finally:
        if cur:
            cur.close()


def average_yield():
    cur = None
    try:
        cur = connfile.connectdb()
        sql = "SELECT AVG(cpdiscountrate) as avg_yield FROM issuance"
        cur.execute(sql)
        row = cur.fetchone()

        avg_yield = parse_float(row[0]) if row[0] else 0.0

        # Dummy percentage change (replace with real calculation)
        change = 0.8

        result = {
            "avgYield": f"{avg_yield:.2f}%",
            "change": f"{change:+.1f}%",
            "trend": "from last quarter",
            "trendColor": "success" if change >= 0 else "error"
        }
        return result  # ✅ return dict, not JSONResponse

    except Exception as e:
        return {"error": str(e)}
    finally:
        if cur:
            try:
                cur.close()
            except:
                pass

def average_maturity():
    cur = None
    try:
        cur = connfile.connectdb()

        # Calculate average maturity in days
        sql = "SELECT AVG(cpmaturitydate - cpissuedate) as avg_maturity FROM issuance"
        cur.execute(sql)
        row = cur.fetchone()

        avg_days = None
        if row and row[0] is not None:
            # row[0] is a timedelta → convert to days
            avg_days = row[0].days

        # Example credit rating mix (replace with real query if you have a ratings table/column)
        credit_mix = "AAA: 65%"

        result = {
            "avgMaturity": f"{avg_days} days" if avg_days is not None else "0 days",
            "creditMix": credit_mix,
            "trendColor": "info"
        }
        return result

    except Exception as e:
        return {"error": str(e)}

    finally:
        if cur:
            try:
                cur.close()
            except:
                pass

def monthly_returns():
    cur = None
    try:
        cur = connfile.connectdb()

        # Current month investor payouts
        sql_current = """
            SELECT COALESCE(SUM(redfinamount), 0) AS current_returns
            FROM redemption
            WHERE DATE_TRUNC('month', reddate) = DATE_TRUNC('month', CURRENT_DATE)
              AND redstatus = 'Completed'
        """
        cur.execute(sql_current)
        current = cur.fetchone()[0]

        # Previous month investor payouts
        sql_prev = """
            SELECT COALESCE(SUM(redfinamount), 0) AS prev_returns
            FROM redemption
            WHERE DATE_TRUNC('month', reddate) = DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month')
              AND redstatus = 'Completed'
        """
        cur.execute(sql_prev)
        prev = cur.fetchone()[0]

        # Ensure Decimal -> float
        current_val = float(current) if isinstance(current, Decimal) else current or 0.0
        prev_val = float(prev) if isinstance(prev, Decimal) else prev or 0.0

        # % change
        change = 0.0
        if prev_val > 0:
            change = ((current_val - prev_val) / prev_val) * 100

        # Convert to Cr (assuming values in rupees)
        result = {
            "monthlyReturns": f"₹{current_val/1e7:.1f}Cr",
            "change": f"{change:+.0f}%",
            "trend": "this month",
            "trendColor": "success" if change >= 0 else "error"
        }
        return result

    except Exception as e:
        return {"error": str(e)}

    finally:
        if cur:
            try:
                cur.close()
            except:
                pass

def portfolio_allocation():
    cur = None
    try:
        cur = connfile.connectdb()

        sql = """
            SELECT i.isscreditrating,
                   COALESCE(SUM(CAST(REPLACE(REPLACE(inv.invsubscriptionamt, '$', ''), ',', '') AS NUMERIC)), 0) AS total_investment
            FROM investorsub inv
            JOIN issuance i ON inv.cpid = i.cpid
            WHERE i.cpstatus = 'Subscription'
            GROUP BY i.isscreditrating
            ORDER BY total_investment DESC
        """
        cur.execute(sql)
        rows = cur.fetchall()

        chart_data = []
        for row in rows:
            rating = row[0] if row[0] else "Unrated"
            total = float(row[1]) if row[1] else 0.0
            chart_data.append({"rating": rating, "value": total})

        return {"type": "portfolio_allocation", "data": chart_data}

    except Exception as e:
        return {"error": str(e)}

    finally:
        if cur:
            try:
                cur.close()
            except:
                pass



def return_analysis():
    cur = None
    try:
        cur = connfile.connectdb()

        sql = """
            WITH fund_returns AS (
                SELECT 
                    TO_CHAR(reddate, 'YYYY-MM') AS month,
                    COALESCE(SUM(redfinamount), 0) AS total_return
                FROM redemption
                WHERE redstatus = 'Completed'
                GROUP BY TO_CHAR(reddate, 'YYYY-MM')
            ),
            benchmark AS (
                SELECT 
                    TO_CHAR(cpissuedate, 'YYYY-MM') AS month,
                    COALESCE(AVG(cpdiscountrate), 0) AS avg_disc_rate
                FROM issuance
                GROUP BY TO_CHAR(cpissuedate, 'YYYY-MM')
            )
            SELECT 
                COALESCE(f.month, b.month) AS month,
                COALESCE(f.total_return, 0) AS fund_return,
                COALESCE(b.avg_disc_rate, 0) AS benchmark_return
            FROM fund_returns f
            FULL OUTER JOIN benchmark b ON f.month = b.month
            ORDER BY month;
        """

        cur.execute(sql)
        rows = cur.fetchall()

        data = []
        for row in rows:
            data.append({
                "month": row[0],
                "fund_return": float(row[1]) if row[1] else 0.0,
                "benchmark_return": float(row[2]) if row[2] else 0.0,
            })

        return JSONResponse(
            status_code=200,
            content={"type": "return_analysis", "data": data},
        )
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})

    finally:
        if cur:
            try:
                cur.close()
            except:
                pass

def sector_investment():
    """
    Returns sector-wise investment as percentages
    """
    cur = connfile.connectdb()
    query = """
        SELECT o.coresector AS sector, 
               SUM(CAST(REPLACE(REPLACE(i.invsubscriptionamt, '$', ''), ',', '') AS NUMERIC)) AS total_investment
        FROM investorsub i
        INNER JOIN issuance c ON i.cpid = c.cpid
        INNER JOIN organization o ON i.invid = o.orgid
        WHERE o.coresector IS NOT NULL
        GROUP BY o.coresector
        ORDER BY total_investment DESC
    """
    cur.execute(query)
    rows = cur.fetchall()

    totals = [float(row[1]) for row in rows]
    grand_total = sum(totals) if totals else 1  # avoid divide by zero

    percentages = [round((val / grand_total) * 100, 2) for val in totals]

    data = {
        "labels": [row[0] for row in rows],
        "datasets": {
            "label": "Sector Allocation",
            "backgroundColors": ["info", "success", "primary", "warning", "error"],
            "data": percentages,
        },
    }
    return JSONResponse(content=data)


def sector_investment_report(sector: str):
    cur = None
    try:
        cur = connfile.connectdb()

        query = """
            SELECT 
                o.orgname,
                o.coresector,
                i.invname,
                c.cpid,
                c.cpissuedate,
                c.cpmaturitydate,
                c.cpamount,
                c.cpdiscountrate,
                c.cpcurrency,
                CAST(REPLACE(REPLACE(i.invsubscriptionamt, '$', ''), ',', '') AS NUMERIC) AS subscribed_amount
            FROM investorsub i
            INNER JOIN issuance c ON i.cpid = c.cpid
            INNER JOIN organization o ON i.invid = o.orgid
            WHERE LOWER(o.coresector) = LOWER(%s)
            ORDER BY subscribed_amount DESC;
        """

        cur.execute(query, (sector,))
        rows = cur.fetchall()

        result = []
        for row in rows:
            result.append({
                "organization": row[0],
                "sector": row[1],
                "investor": row[2],
                "cpid": row[3],
                "issue_date": str(row[4]),
                "maturity_date": str(row[5]),
                "cpamount": float(row[6]),
                "rate": row[7],
                "currency": row[8],
                "subscribed_amount": float(row[9]),
            })

        return {"sector": sector, "records": result}

    except Exception as e:
        return {"error": str(e)}

    finally:
        if cur:
            cur.close()





def maturity_profile():
    """
    Returns investment distribution by maturity profile (time buckets)
    """
    cur = connfile.connectdb()

    query = """
        SELECT
            CASE
                WHEN c.cpmaturitydate <= NOW() + INTERVAL '3 months' THEN '< 3 Months'
                WHEN c.cpmaturitydate <= NOW() + INTERVAL '6 months' THEN '3-6 Months'
                WHEN c.cpmaturitydate <= NOW() + INTERVAL '12 months' THEN '6-12 Months'
                ELSE '> 12 Months'
            END AS maturity_bucket,
            SUM(
                CAST(REPLACE(REPLACE(i.invsubscriptionamt, '$', ''), ',', '') AS NUMERIC)
            ) AS total_investment
        FROM investorsub i
        INNER JOIN issuance c ON i.cpid = c.cpid
        WHERE c.cpmaturitydate IS NOT NULL
        GROUP BY maturity_bucket
        ORDER BY total_investment DESC;
    """

    cur.execute(query)
    rows = cur.fetchall()

    data = {
        "labels": [row[0] for row in rows],   # ✅ maturity_bucket
        "datasets": {
            "label": "Maturity Profile",
            "backgroundColors": ["info", "success", "primary", "warning"],
            "data": [float(row[1]) for row in rows],  # ✅ total_investment
        },
    }

    return JSONResponse(content=data)


def maturity_profile_report(range: str):

    try:
        conn = connfile.connectdb1()
        cur = conn.cursor()

        range_map = {
            "< 3 Months": (0, 3),
            "3-6 Months": (3, 6),
            "6-12 Months": (6, 12),
            "> 12 Months": (12, 999)
        }

        range = range.replace("%20", " ").strip()
        print("Requested:", range)

        if range not in range_map:
            return JSONResponse(status_code=200, content={
                "status": False,
                "message": f"No CPs found under: {range} (Invalid Range Mapping)",
                "data": []
            })

        min_m, max_m = range_map[range]

        query = """
            SELECT 
                i.invname,
                c.cpid AS issid,
                c.cpamount AS cptotalvalue,
                c.cpdiscountrate,
                c.cpmaturitydate,
                (
                    EXTRACT(year FROM age(c.cpmaturitydate, NOW())) * 12 +
                    EXTRACT(month FROM age(c.cpmaturitydate, NOW()))
                ) AS months_remaining
            FROM investorsub i
            INNER JOIN issuance c ON i.cpid = c.cpid
            WHERE (
                    EXTRACT(year FROM age(c.cpmaturitydate, NOW())) * 12 +
                    EXTRACT(month FROM age(c.cpmaturitydate, NOW()))
                  ) BETWEEN %s AND %s
            ORDER BY months_remaining ASC;
        """

        cur.execute(query, (min_m, max_m))
        rows = cur.fetchall()

        columns = [col[0] for col in cur.description]

        from decimal import Decimal
        from datetime import timedelta, date, datetime

        def convert(v):
            if isinstance(v, Decimal):
                return float(v)
            if isinstance(v, timedelta):
                return v.days
            if isinstance(v, (datetime, date)):
                return v.isoformat()  # 👈 Converts to "2025-02-15"
            return v

        data = [
            {col: convert(val) for col, val in zip(columns, row)}
            for row in rows
        ]

        return JSONResponse(status_code=200, content={
            "status": True,
            "requested_range": range,
            "count": len(data),
            "data": data
        })

    except Exception as e:
        print("❌ ERROR:", e)
        return JSONResponse(status_code=500, content={"error": str(e)})

    finally:
        cur.close()
        conn.close()


def risk_return_profile():
    """
    Returns Radar chart data: Risk vs Return per sector
    """

    cur = connfile.connectdb()

    query = """

 SELECT o.coresector AS sector,
               c.isscreditrating AS rating,
               c.cpdiscountrate AS discount_rate
        FROM issuance c, organization o, investorsub i
        WHERE o.coresector IS NOT NULL and c.cpid = i.cpid
		and i.invid = o.orgid
    """
    cur.execute(query)
    rows = cur.fetchall()
    print(rows)
    # fallback data if DB empty
    if not rows:
        labels = ["Banking", "Manufacturing", "IT Services", "Energy"]
        avg_risk = [3, 4, 2, 5]
        avg_return = [7.5, 6.2, 8.0, 5.5]
    else:
        # compute avg risk & return per sector
        RATING_TO_SCORE = {"AAA": 1,"AA":2,"A":3,"BBB":4,"BB":5,"B":6,"CCC":7}
        sector_data = {}
        for row in rows:
            sector = row[0]
            rating = row[1]
            discount_rate = float(row[2]) if row[2] else 0
            risk_score = RATING_TO_SCORE.get(rating, 5)

            if sector not in sector_data:
                sector_data[sector] = {"risks": [], "returns": []}
            sector_data[sector]["risks"].append(risk_score)
            sector_data[sector]["returns"].append(discount_rate)

        labels, avg_risk, avg_return = [], [], []
        for sector, vals in sector_data.items():
            labels.append(sector)
            avg_risk.append(sum(vals["risks"])/len(vals["risks"]))
            avg_return.append(sum(vals["returns"])/len(vals["returns"]))

    data = {
        "labels": labels,
        "datasets": [
            {"label": "Risk Score", "color": "error", "data": avg_risk, "borderDash":[5,5]},
            {"label": "Return (%)", "color": "success", "data": avg_return}
        ],
    }
    return JSONResponse(content=data)

def investment_performance_region_market():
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

def investor_portfolio_report(investor: str):
    cur = None
    try:
        cur = connfile.connectdb()

        query = """
            SELECT 
                i.invname,
                i.cpid,
                c.cpissuedate,
                c.cpmaturitydate,
                c.cpamount,
                c.cpdiscountrate,
                c.cptenure,
                c.cpcurrency,
                CAST(REPLACE(REPLACE(i.invsubscriptionamt, '$', ''), ',', '') AS NUMERIC) AS subscribed_amount
            FROM investorsub i
            JOIN issuance c ON i.cpid = c.cpid
            WHERE c.cpstatus = 'Subscription'
            AND TRIM(i.invname) = %s
            ORDER BY c.cpissuedate DESC;
        """
        cur.execute(query, (investor,))
        rows = cur.fetchall()

        result = []
        for row in rows:
            result.append({
                "invname": row[0],
                "cpid": row[1],
                "cpissuedate": str(row[2]),
                "cpmaturitydate": str(row[3]),
                "cpamount": float(row[4]),
                "cpdiscountrate": row[5],
                "cptenure": row[6],
                "cpcurrency": row[7],
                "subscribed_amount": float(row[8]) if isinstance(row[8], Decimal) else row[8],
            })

        return {"investor": investor, "records": result}

    except Exception as e:
        return {"error": str(e)}

    finally:
        if cur:
            cur.close()