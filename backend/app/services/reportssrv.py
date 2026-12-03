from typing import List
from decimal import Decimal
from app.config import connfile
from datetime import date, timedelta
import datetime
import psycopg2

def listsubscription():
    issuance = []
    conndb = None

    try:
        conndb = connfile.connectdb()
        sql = """
            SELECT a.*, b.*
            FROM issuance a
            INNER JOIN investorsub b ON a.cpid = b.cpid
            WHERE a.cpstatus = %s
        """
        conndb.execute(sql, ("Subscription",))
        rows = conndb.fetchall()
        for row in rows:
            # status = row[7]
            # print(status)
            # if status == 'Active':
            issuance.append(
                {"issid": str(row[0]), "issName": row[1], "issAddress": row[2], "issCity": row[3], "issStates": row[4],
                 "issCountry": row[5], "issPincode": str(row[6]), "issPhoneno": str(row[7]), "issEmail": row[8],
                 "issCreditrating": row[9],
                 "issCreditratingAgency": row[10], "issAccountNumber": str(row[11]), "issBankName": row[12],
                 "issIfscCode": row[13],
                 "cpId": str(row[14]), "cpAmount": str(row[15]), "cpDiscountRate": str(row[16]), "cpIssueDate": str(row[17]),
                 "cpMaturityDate": str(row[18]),
                 "cpTenure": str(row[19]), "cpCurrency": row[20], "cpIssuancePurpose": row[21], "cptotalvalue": str(row[22]),
                 "cppaymentfreq": row[23], "cppaymentterms": row[24], "cpstatus": row[25], "invid": row[26],
                 "invname": row[28], "invsubamt": row[33], "invcurrency": row[34], "invsubdate": str(row[40])})
        return issuance
    except Exception as e:
        print(f"Error fetching subscription records: {e}")

    finally:
        if conndb:
            try:
                conndb.close()
            except Exception as close_err:
                print(f"Error closing DB connection: {close_err}")


def listredemption():
    """
        Fetch all issuance records where cpstatus = 'Redemption'.
        """
    issuance = []
    conndb = None

    try:
        conndb = connfile.connectdb()
        sql = """
                   SELECT a.*, b.*
                   FROM issuance a
                   INNER JOIN redemption b ON a.cpid = b.cpid
                   WHERE a.cpstatus = %s
               """
        conndb.execute(sql, ("Redemption",))
        rows = conndb.fetchall()
        for row in rows:
            # status = row[7]
            # print(status)
            # if status == 'Active':
            issuance.append(
                {"issid": str(row[0]), "issName": row[1], "issAddress": row[2], "issCity": row[3], "issStates": row[4],
                 "issCountry": row[5], "issPincode": str(row[6]), "issPhoneno": str(row[7]), "issEmail": row[8],
                 "issCreditrating": row[9],
                 "issCreditratingAgency": row[10], "issAccountNumber": str(row[11]), "issBankName": row[12],
                 "issIfscCode": row[13],
                 "cpId": str(row[14]), "cpAmount": str(row[15]), "cpDiscountRate": str(row[16]), "cpIssueDate": str(row[17]),
                 "cpMaturityDate": str(row[18]),
                 "cpTenure": str(row[19]), "cpCurrency": row[20], "cpIssuancePurpose": row[21], "cptotalvalue": str(row[22]),
                 "cppaymentfreq": row[23], "cppaymentterms": row[24], "cpstatus": row[25],
                 "redid": str(row[26]), "cpid": str(row[27]), "redamount": str(row[28]), "reddate": str(row[29]),
                 "redstatus": str(row[30]), "redpenalty": str(row[31]),
                 "redfinamount": str(row[32]), "redtransferinvid": str(row[33]), "redtransferamt": str(row[34]),
                 "redtransfercpid": str(row[35]), "redtype": str(row[36]), "redmaturitydate": str(row[37])
                 })

    except Exception as e:
        print(f"Error fetching redemption issuance records: {e}")

    finally:
        if conndb:
            try:
                conndb.close()
            except Exception:
                pass  # ignore close errors

    return issuance



import psycopg2.extras

def cp_analysis(start_date=None, end_date=None, rating=None, investor=None):
    """
    CP Issuance Analysis filtered by optional start_date, end_date, rating, investor
    """
    cur = None
    try:
        cur = connfile.connectdb()  # this is already a cursor

        sql = """
            SELECT 
                i.issid,
                i.issname,
                i.issaddress,
                i.isscity,
                i.issstates,
                i.isscountry,
                i.isspincode,
                i.issphoneno,
                i.issemail,
                i.isscreditrating,
                i.isscreditratingagency,
                i.issaccountnumber,
                i.issbankname,
                i.issifsccode,
                i.cpid,
                i.cpamount,
                i.cpdiscountrate,
                i.cpissuedate,
                i.cpmaturitydate,
                i.cptenure,
                i.cpcurrency,
                i.cpissuancepurpose,
                i.cptotalvalue,
                i.cpstatus,
                inv.invid,
                inv.invname AS invname,
                inv.invtype AS invtype,
                inv.invsubscriptionamt,
                inv.invcurrency AS invcurrency,
                inv.invsubdate
            FROM issuance i
            LEFT JOIN investorsub inv ON i.cpid = inv.cpid
            WHERE 1=1
        """

        params = []
        if start_date:
            sql += " AND i.cpissuedate >= %s"
            params.append(start_date)
        if end_date:
            sql += " AND i.cpissuedate <= %s"
            params.append(end_date)
        if rating:
            sql += " AND i.isscreditrating = %s"
            params.append(rating)
        if investor:
            sql += " AND inv.invname ILIKE %s"
            params.append(f"%{investor}%")

        sql += " ORDER BY i.cpissuedate DESC"
        cur.execute(sql, params)

        rows = cur.fetchall()
        # convert tuples to dicts manually
        columns = [desc[0] for desc in cur.description]
        result = [dict(zip(columns, row)) for row in rows]

        # Convert to proper format for frontend
        output = []
        for row in result:
            output.append({
                "cpId": row["cpid"],
                "issuerId": row["issid"],
                "issName": row["issname"],
                "issAddress": row["issaddress"],
                "issCity": row["isscity"],
                "issStates": row["issstates"],
                "issCountry": row["isscountry"],
                "issPincode": row["isspincode"],
                "issPhoneno": parse_float(row["issphoneno"]),
                "issEmail": row["issemail"],
                "issCreditrating": row["isscreditrating"],
                "issCreditratingAgency": row["isscreditratingagency"],
                "issAccountNumber": row["issaccountnumber"],
                "issBankName": row["issbankname"],
                "issIfscCode": row["issifsccode"],
                "cpAmount": parse_float(row["cpamount"]),
                "cpDiscountRate": parse_float(row["cpdiscountrate"]),
                "cpIssueDate": row["cpissuedate"].isoformat() if row["cpissuedate"] else None,
                "cpMaturityDate": row["cpmaturitydate"].isoformat() if row["cpmaturitydate"] else None,
                "cpTenure": parse_float(row["cptenure"]),
                "cpCurrency": row["cpcurrency"],
                "cpIssuancePurpose": row["cpissuancepurpose"],
                "cpTotalValue": parse_float(row["cptotalvalue"]),
                "cpStatus": row["cpstatus"],
                "investorId": row["invid"],
                "invName": row["invname"],
                "invType": row["invtype"],
                "invSubscriptionAmt": parse_float(row["invsubscriptionamt"]) if row["invsubscriptionamt"] else None,
                "invCurrency": row["invcurrency"],
                "invSubDate": row["invsubdate"].isoformat() if row["invsubdate"] else None
            })

        return output

    except Exception as e:
        return {"error": str(e)}
    finally:
        if cur:
            try:
                cur.close()
            except:
                pass


def parse_float(value):
    """Convert Decimal or numeric string to float safely."""
    if value is None:
        return None
    if isinstance(value, Decimal):
        return float(value)
    if isinstance(value, (int, float)):
        return float(value)
    if isinstance(value, str):
        # Remove commas or $ if present
        return float(value.replace(',', '').replace('$',''))
    return None
