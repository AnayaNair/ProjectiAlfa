from app.config import connfile
from datetime import date, timedelta
import datetime
import psycopg2
import psycopg2
from app.endpoints import email
def getissid():
    """
    Fetch the next issuance ID by incrementing the maximum existing ISS ID.
    Returns:
        int: The next issuance ID, or None if error.
    """
    conndb = None
    cursor = None
    try:
        conndb = connfile.connectdb()

        # If connectdb returns a connection, get a cursor
        if hasattr(conndb, "cursor"):
            cursor = conndb.cursor()
        else:
            # If it already returns a cursor
            cursor = conndb

        sql_query = """
            SELECT MAX(REPLACE(issid, 'ISS', '')::INTEGER)
            FROM issuance
        """
        cursor.execute(sql_query)
        result = cursor.fetchone()

        max_id = result[0] if result and result[0] is not None else 0
        return max_id + 1

    except Exception as e:
        print(f"Error fetching next issid: {e}")
        return None

    finally:
        # Close cursor safely
        if cursor:
            try:
                cursor.close()
            except Exception:
                pass
        # Close connection safely (only if it’s really a connection)
        if conndb and conndb is not cursor:
            try:
                conndb.close()
            except Exception:
                pass


def getcpid():
    """
    Fetch the next CPID by incrementing the numeric part of CP IDs.
    """
    prefix = "CP/ISS/REQ/2024-25/"
    conndbid = None
    cursor = None

    try:
        conndbid = connfile.connectdb()
        # sqlqueryid = "select MAX(REPLACE(cpid, 'CP/ISS/REQ/2024-25/', '')::integer) as cpid from issuance"
        sqlqueryid = "SELECT MAX(SUBSTRING(cpid FROM 'CP/ISS/REQ/2024-25/([0-9]+)')::integer) AS cpid FROM issuance WHERE cpid ~ 'CP/ISS/REQ/2024-25/[0-9]+$'"
        print(sqlqueryid)
        conndbid.execute(sqlqueryid)
        rowsid = conndbid.fetchone()
        print(rowsid[0])
        cpid = 0
        if (str(rowsid[0]) == "None"):
            cpid = 1
        else:
            cpid = str(rowsid[0] + 1)
        print(cpid)
        return cpid

    except Exception as e:
        print(f"Error fetching next cpid: {e}")
        return None

    finally:
        if conndbid:
            conndbid.close()
        if cursor:
            try:
                cursor.close()
            except Exception:
                pass


def getiss(issid):
    """
    Fetch issuance record(s) for a given issid.

    Args:
        issid (str | int): The issuance ID.

    Returns:
        list[dict]: Issuance records as list of dicts (empty list if none found).
    """
    issuance = []
    query = "SELECT * FROM issuance WHERE issid = %s"
    cursor = None

    try:
        # connectdb() already returns a cursor
        cursor = connfile.connectdb()

        cursor.execute(query, (issid,))
        rows = cursor.fetchall()
        col_names = [desc[0] for desc in cursor.description]

        for row in rows:
            issuance.append(
                {"issid": str(row[0]), "issName": str(row[1]), "issAddress": str(row[2]), "issCity": str(row[3]),
                 "issStates": str(row[4]),
                 "issCountry": str(row[5]), "issPincode": str(row[6]), "issPhoneno": str(row[7]),
                 "issEmail": str(row[8]), "issCreditrating": str(row[9]),
                 "issCreditratingAgency": str(row[10]), "issAccountNumber": str(row[11]), "issBankName": str(row[12]),
                 "issIfscCode": str(row[13]),
                 "cpId": str(row[14]), "cpAmount": str(row[15]), "cpDiscountRate": str(row[16]),
                 "cpIssueDate": str(row[17]), "cpMaturityDate": str(row[18]),
                 "cpTenure": str(row[19]), "cpCurrency": str(row[20]), "cpIssuancePurpose": str(row[21]),
                 "cptotalvalue": str(row[22]),
                 "cppaymentfreq": str(row[23]), "cppaymentterms": str(row[24]), "cpStatus": str(row[25])})


        return issuance

    except Exception as e:
        print(f"Error fetching issuance with issid {issid}: {e}")
        return []

    finally:
        if cursor:
            try:
                cursor.close()
            except Exception:
                pass



def get_iss(issid):
    issuance = []
    conndb = None
    cursor = None
    query = "SELECT * FROM issuance WHERE issid = %s"
    try:
        # Get DB connection + cursor
        conndb = connfile.connectdb()
        cursor = conndb.cursor()

        cursor.execute(query, (issid,))
        rows = cursor.fetchall()
        for row in rows:
            print(row)
            issuance.append(
                {"issid": str(row[0]), "issName": str(row[1]), "issAddress": str(row[2]), "issCity": str(row[3]), "issStates": str(row[4]),
                "issCountry": str(row[5]), "issPincode": str(row[6]), "issPhoneno": str(row[7]), "issEmail": str(row[8]), "issCreditrating": str(row[9]),
                "issCreditratingAgency": str(row[10]), "issAccountNumber": str(row[11]), "issBankName": str(row[12]), "issIfscCode": str(row[13]),
                "cpId": str(row[14]), "cpAmount": str(row[15]), "cpDiscountRate": str(row[16]), "cpIssueDate": str(row[17]), "cpMaturityDate": str(row[18]),
                "cpTenure": str(row[19]), "cpCurrency": str(row[20]), "cpIssuancePurpose": str(row[21]), "cptotalvalue": str(row[22]),
                "cppaymentfreq": str(row[23]), "cppaymentterms": str(row[24]), "cpStatus": str(row[25])})
        return issuance

    except Exception as e:
        print(f"Error fetching issuance for issid {issid}: {e}")
        return []

    finally:
        if cursor:
            cursor.close()
        if conndb:
            conndb.close()



def getcpdata(cpid):
    """
    Fetch issuance records for a given CPID.

    Args:
        cpid (str): The CPID to fetch.

    Returns:
        list[dict]: List of issuance records (empty if none found).
    """
    issuance = []
    cursor = None

    try:
        # connectdb() returns a cursor directly
        cursor = connfile.connectdb()

        # Use parameterized query to prevent SQL injection
        sql_query = "SELECT * FROM issuance WHERE TRIM(cpid) = %s"
        cursor.execute(sql_query, (cpid.strip(),))
        rows = cursor.fetchall()

        for row in rows:
            issuance.append( {"issid": str(row[0]), "issName": str(row[1]), "issAddress": str(row[2]),
            "issCity": str(row[3]), "issStates": str(row[4]), "issCountry": str(row[5]), "issPincode": str(row[6]),
            "issPhoneno": str(row[7]), "issEmail": str(row[8]), "issCreditrating": str(row[9]), "issCreditratingAgency": str(row[10]),
            "issAccountNumber": str(row[11]), "issBankName": str(row[12]), "issIfscCode": str(row[13]), "cpId": str(row[14]),
            "cpAmount": str(row[15]), "cpDiscountRate": str(row[16]), "cpIssueDate": str(row[17]), "cpMaturityDate": str(row[18]),
            "cpTenure": str(row[19]), "cpCurrency": str(row[20]), "cpIssuancePurpose": str(row[21]), "cptotalvalue": str(row[22]),
            "cppaymentfreq": str(row[23]), "cppaymentterms": str(row[24]), "cpStatus": str(row[25])})

        return issuance

    except Exception as e:
        print(f"Error fetching CP data for CPID {cpid}: {e}")
        return []

    finally:
        if cursor:
            try:
                cursor.close()
            except Exception:
                pass



def listiss():
    """
    Fetch all issuance records.

    Returns:
        list[dict]: List of issuance records as dictionaries.
    """
    issuance = []
    query = "SELECT * FROM issuance"
    cursor = None

    try:
        # connectdb() already returns a cursor
        cursor = connfile.connectdb()

        cursor.execute(query)
        rows = cursor.fetchall()

        for row in rows:
            issuance.append(
                {"issid": str(row[0]), "issName": row[1], "issAddress": row[2], "issCity": row[3], "issStates": row[4],
                 "issCountry": row[5], "issPincode": str(row[6]), "issPhoneno": str(row[7]), "issEmail": row[8],
                 "issCreditrating": row[9],
                 "issCreditratingAgency": row[10], "issAccountNumber": str(row[11]), "issBankName": row[12],
                 "issIfscCode": row[13],
                 "cpId": str(row[14]), "cpAmount": str(row[15]), "cpDiscountRate": str(row[16]),
                 "cpIssueDate": str(row[17]),
                 "cpMaturityDate": str(row[18]),
                 "cpTenure": str(row[19]), "cpCurrency": row[20], "cpIssuancePurpose": row[21],
                 "cptotalvalue": str(row[22]),
                 "cppaymentfreq": row[23], "cppaymentterms": row[24], "cpstatus": row[25]})
        return issuance

    except Exception as e:
        print(f"Error fetching issuance list: {e}")
        return []

    finally:
        if cursor:
            try:
                cursor.close()
            except Exception:
                pass



def listissadminappr():
    """
    Fetch issuance records with admin approval details.
    Includes investor subscription, redemption, and agreement info.

    Returns:
        list[dict]: Issuance records with related statuses.
    """
    issuance = []

    # Single query using LEFT JOINs
    sql_main = """
        SELECT 
            i.issid, i.issName, i.issAddress, i.issCity, i.issStates,
            i.issCountry, i.issPincode, i.issPhoneno, i.issEmail, 
            i.issCreditrating, i.issCreditratingAgency, i.issAccountNumber, 
            i.issBankName, i.issIfscCode, i.cpId, i.cpAmount, i.cpDiscountRate, 
            i.cpIssueDate, i.cpMaturityDate, i.cpTenure, i.cpCurrency, 
            i.cpIssuancePurpose, i.cptotalvalue, i.cppaymentfreq, i.cppaymentterms, i.cpstatus,

            COALESCE(invsub.invstatus, 'Not Taken') as substatus,
            COALESCE(red.redstatus, 'Not Taken') as redstatus,
            org.orgid as invid,
            org.orgname as invname,
            agr.agreementid,
            agr.status as agreementstatus,  
            org_iss.orgid AS issuer_orgid,
            org_iss.orgname AS issuer_orgname

        FROM issuance i
        LEFT JOIN investorsub invsub 
            ON TRIM(invsub.cpid) = TRIM(i.cpid)
        LEFT JOIN organization org 
            ON org.orgid = invsub.invid
        LEFT JOIN redemption red 
            ON TRIM(red.cpid) = TRIM(i.cpid)
        LEFT JOIN agreement agr
            ON TRIM(agr.cpid) = TRIM(i.cpid)
        -- 🔥 NEW JOIN FOR ISSUER
        LEFT JOIN organization org_iss
            ON LOWER(TRIM(org_iss.orgname)) = LOWER(TRIM(i.issname))
    """

    sql_pending = """
        SELECT cpid 
        FROM investorsub 
        WHERE invstatus = 'Requested' 
        AND cpid NOT IN (SELECT cpid FROM agreement)
    """

    cursor = None
    try:
        # connectdb() returns a cursor
        cursor = connfile.connectdb()

        # Main query
        cursor.execute(sql_main)
        rows = cursor.fetchall()

        # Pending CPIDs
        cursor.execute(sql_pending)
        pending_cpids = {(r[0] or "").strip() for r in cursor.fetchall() if r and r[0]}

        for row in rows:
            cpid = (row[14] or "").strip()
            agreementstatus = row[-1]
            if cpid in pending_cpids:
                agreementstatus = 'PENDING'

            issuance.append({
                "issid": str(row[0]),
                "issName": row[1],
                "issAddress": row[2],
                "issCity": row[3],
                "issStates": row[4],
                "issCountry": row[5],
                "issPincode": str(row[6]),
                "issPhoneno": str(row[7]),
                "issEmail": row[8],
                "issCreditrating": row[9],
                "issCreditratingAgency": row[10],
                "issAccountNumber": str(row[11]),
                "issBankName": row[12],
                "issIfscCode": row[13],
                "cpId": str(row[14]),
                "cpAmount": str(row[15]),
                "cpDiscountRate": str(row[16]),
                "cpIssueDate": str(row[17]),
                "cpMaturityDate": str(row[18]),
                "cpTenure": str(row[19]),
                "cpCurrency": row[20],
                "cpIssuancePurpose": row[21],
                "cptotalvalue": str(row[22]),
                "cppaymentfreq": row[23],
                "cppaymentterms": row[24],
                "cpstatus": row[25],
                "substatus": row[26],
                "redstatus": row[27],
                "invid": str(row[28]) if row[28] else "",
                "invname": row[29] if row[29] else "",
                "agreementid": row[30] if row[30] else "",
                "agreementstatus": row[31] if row[31] else agreementstatus,
                "issorgid": str(row[32]) if row[32] else "",
                "issorgname": str(row[33]) if row[33] else ""
            })

        return issuance

    except Exception as e:
        print(f"Error fetching admin approval issuance list: {e}")
        return []

    finally:
        if cursor:
            try:
                cursor.close()
            except Exception:
                pass

def listissclient(org):
    issuance = []

    conndb = None
    conndbid = None



    try:
        conndb = connfile.connectdb()

        # Get orgid of the logged-in client
        sql_user = "SELECT orgid FROM alfauser WHERE username = %s"
        conndb.execute(sql_user, (org,))
        user = conndb.fetchone()
        if not user:
            return issuance
        orgid = str(user[0])
        print(orgid)

        sqlquery = """
                SELECT 
                    iss.issid, iss.issname, iss.issaddress, iss.isscity, iss.issstates,
                    iss.isscountry, iss.isspincode, iss.issphoneno, iss.issemail, 
                    iss.isscreditrating, iss.isscreditratingagency, iss.issaccountnumber, 
                    iss.issbankname, iss.issifscCode, iss.cpid, iss.cpAmount, iss.cpdiscountrate, 
                    iss.cpissuedate, iss.cpmaturitydate, iss.cptenure, iss.cpcurrency, 
                    iss.cpissuancepurpose, iss.cptotalvalue, iss.cppaymentfreq, iss.cppaymentterms, 
                    iss.cpstatus,
    
                    COALESCE(invsub.invstatus, '') as substatus,
                    COALESCE(red.redstatus, '') as redstatus,
                    COALESCE(org.orgid, '') as invid,
                    COALESCE(org.orgname, '') as invname,
                    agr.agreementid,
                    agr.status as agreementstatus,  -- 🔥 Added: Issuer Org ID + Name
                    COALESCE(org_iss.orgid, '')   AS issuer_orgid,
                    COALESCE(org_iss.orgname, '') AS issuer_orgname
    
                FROM issuance iss
                LEFT JOIN investorsub invsub 
                    ON TRIM(invsub.cpid) = TRIM(iss.cpid)
                LEFT JOIN organization org 
                    ON org.orgid = invsub.invid
                LEFT JOIN redemption red 
                    ON TRIM(red.cpid) = TRIM(iss.cpid)
                LEFT JOIN agreement agr 
                    ON TRIM(agr.cpid) = TRIM(iss.cpid)
                -- 🔥 New Issuer Join
                LEFT JOIN organization org_iss
                    ON LOWER(TRIM(org_iss.orgname)) = LOWER(TRIM(iss.issname))
                WHERE iss.cpstatus = 'Issuance'
    
                UNION
    
                SELECT 
                    iss.issid, iss.issname, iss.issaddress, iss.isscity, iss.issstates,
                    iss.isscountry, iss.isspincode, iss.issphoneno, iss.issemail, 
                    iss.isscreditrating, iss.isscreditratingagency, iss.issaccountnumber, 
                    iss.issbankname, iss.issifscCode, iss.cpid, iss.cpAmount, iss.cpdiscountrate, 
                    iss.cpissuedate, iss.cpmaturitydate, iss.cptenure, iss.cpcurrency, 
                    iss.cpissuancepurpose, iss.cptotalvalue, iss.cppaymentfreq, iss.cppaymentterms, 
                    iss.cpstatus, 
    
                    COALESCE(invsub.invstatus, '') as substatus,
                    COALESCE(red.redstatus, '') as redstatus,
                    COALESCE(org.orgid, '') as invid,
                    COALESCE(org.orgname, '') as invname,
                    agr.agreementid,
                    agr.status as agreementstatus, 
                    -- 🔥 Added: Issuer Org ID + Name
                    COALESCE(org_iss.orgid, '')   AS issuer_orgid,
                    COALESCE(org_iss.orgname, '') AS issuer_orgname
    
                FROM issuance iss
                INNER JOIN investorsub invsub 
                    ON TRIM(iss.cpid) = TRIM(invsub.cpid)
                LEFT JOIN organization org 
                    ON org.orgid = invsub.invid
                LEFT JOIN redemption red 
                    ON TRIM(red.cpid) = TRIM(iss.cpid)
                LEFT JOIN agreement agr 
                    ON TRIM(agr.cpid) = TRIM(iss.cpid)
                -- 🔥 New Issuer Join
                LEFT JOIN organization org_iss
                    ON LOWER(TRIM(org_iss.orgname)) = LOWER(TRIM(iss.issname))
                WHERE invsub.invid = %s
            """
        print(sqlquery)
        conndb.execute(sqlquery, (orgid,))
        rows = conndb.fetchall()
        # print(rows)

        conndbid = connfile.connectdb()
        sqlqueryid = "select cpid from investorsub where invstatus = 'Requested' and cpid not in "
        sqlqueryid += "(select cpid from agreement)"
        print(sqlqueryid)
        conndbid.execute(sqlqueryid)
        rowsid = conndbid.fetchall()

        # rowsid is a list of 1-column tuples; build a set for O(1) membership
        pending_cpids = {(r[0] or "").strip() for r in rowsid if r and r[0]}



        for row in rows:

            # If row is a dict from a DictCursor:
            # cpid = (row.get('cpid') or "").strip()

            # If row is a tuple and CPID is the 15th selected column (adjust index if different):
            cpid = (row[14] or "").strip()

            is_pending = cpid in pending_cpids
            # Example: set agreementstatus in Python if you need to override/null-fill
            agreementstatus = row_agreementstatus = row[-1]  # or row['agreementstatus'] if dict
            if is_pending:
                agreementstatus = 'PENDING'

            issuance.append(
                {
                    "issid": str(row[0]),
                    "issName": row[1],
                    "issAddress": row[2],
                    "issCity": row[3],
                    "issStates": row[4],
                    "issCountry": row[5],
                    "issPincode": str(row[6]),
                    "issPhoneno": str(row[7]),
                    "issEmail": row[8],
                    "issCreditrating": row[9],
                    "issCreditratingAgency": row[10],
                    "issAccountNumber": str(row[11]),
                    "issBankName": row[12],
                    "issIfscCode": row[13],
                    "cpId": str(row[14]),
                    "cpAmount": str(row[15]),
                    "cpDiscountRate": str(row[16]),
                    "cpIssueDate": str(row[17]),
                    "cpMaturityDate": str(row[18]),
                    "cpTenure": str(row[19]),
                    "cpCurrency": row[20],
                    "cpIssuancePurpose": row[21],
                    "cptotalvalue": str(row[22]),
                    "cppaymentfreq": row[23],
                    "cppaymentterms": row[24],
                    "cpstatus": row[25],
                    "substatus": row[26] if row[26] else "",
                    "redstatus": row[27] if row[27] else "",
                    "invid": str(row[28]) if row[28] else "",
                    "invname": row[29] if row[29] else "",
                    "agreementid": row[30] if row[30] else "",
                    "agreementstatus": row[29] if row[29] else "",
                    "issorgid": str(row[32]) if row[32] else "",
                    "issorgname": str(row[33]) if row[33] else ""
                    # "agreementstatus": row[31] if row[31] else ""
                }
            )
        print(issuance)
        return issuance
    except Exception as e:
        print(f"Error fetching client issuance list for {org}: {e}")
        return []

    finally:
        if conndbid:
            conndbid.close()
        if conndb:
            conndb.close()


def listississuance():
    issuance = []
    conndb = None
    try:
        conndb = connfile.connectdb()
        conndb.execute("select * from issuance where cpstatus = 'Issuance' order by cpid")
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
                 "cppaymentfreq": row[23], "cppaymentterms": row[24], "cpstatus": row[25]})
        return issuance
    except Exception as e:
        # Log or print error (use logging in production)
        print(f"Error fetching issuance records: {e}")

    finally:
        if conndb:
            try:
                conndb.close()
            except Exception:
                pass  # ignore close errors


def listisssubsc():
    issuance = []
    conndb = None

    try:
        conndb = connfile.connectdb()
        # sql = "SELECT * FROM issuance WHERE  cpstatus = %s"
        sql = """
                         SELECT iss.*
                         FROM issuance iss
                         INNER JOIN investorsub inv 
                             ON iss.cpid = inv.cpid
                         WHERE iss.cpstatus = 'Subscription'
                           AND inv.invstatus = 'Approved'
                          -- and iss.cpid in (select cpid from agreement where status = 'COMPLETED')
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
                 "cppaymentfreq": row[23], "cppaymentterms": row[24], "cpstatus": row[25]})
        return issuance
    except Exception as e:
        print(f"Error fetching subscription records: {e}")

    finally:
        if conndb:
            try:
                conndb.close()
            except Exception as close_err:
                print(f"Error closing DB connection: {close_err}")

def listisssubscclient(org):
    issuance = []
    conndb = None
    conndb1 = None
    try:
        # Step 1: Get orgid for the given username
        conndb = connfile.connectdb()
        sql_user = "SELECT orgid FROM alfauser WHERE username = %s"
        conndb.execute(sql_user, (org,))
        user = conndb.fetchone()

        if not user:
            return issuance  # no such user

        orgid = str(user[0])

        # Step 2: Fetch subscription records
        conndb1 = connfile.connectdb()
        sqlquery = """
                    SELECT iss.*
                    FROM issuance iss
                    INNER JOIN investorsub inv 
                        ON iss.cpid = inv.cpid
                    WHERE inv.invid = %s
                      AND iss.cpstatus = 'Subscription'
                      AND inv.invstatus = 'Approved'
                    --  and iss.cpid in (select cpid from agreement where status = 'COMPLETED')
                """
        conndb1.execute(sqlquery, (orgid,))
        rows = conndb1.fetchall()
        for row in rows:
            issuance.append(
                {"issid": str(row[0]), "issName": row[1], "issAddress": row[2], "issCity": row[3], "issStates": row[4],
                 "issCountry": row[5], "issPincode": str(row[6]), "issPhoneno": str(row[7]), "issEmail": row[8],
                 "issCreditrating": row[9],
                 "issCreditratingAgency": row[10], "issAccountNumber": str(row[11]), "issBankName": row[12],
                 "issIfscCode": row[13],
                 "cpId": str(row[14]), "cpAmount": str(row[15]), "cpDiscountRate": str(row[16]), "cpIssueDate": str(row[17]),
                 "cpMaturityDate": str(row[18]),
                 "cpTenure": str(row[19]), "cpCurrency": row[20], "cpIssuancePurpose": row[21], "cptotalvalue": str(row[22]),
                 "cppaymentfreq": row[23], "cppaymentterms": row[24], "cpstatus": row[25]})
    except Exception as e:
        print(f"Error fetching subscription records for client {org}: {e}")

    finally:
        for conn in (conndb, conndb1):
            if conn:
                try:
                    conn.close()
                except Exception as close_err:
                    print(f"Error closing DB connection: {close_err}")

    return issuance


def listissredemp():
    """
        Fetch all issuance records where cpstatus = 'Redemption'.
        """
    issuance = []
    conndb = None

    try:
        conndb = connfile.connectdb()
        sql = "SELECT * FROM issuance WHERE cpstatus = %s"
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
                 "cppaymentfreq": row[23], "cppaymentterms": row[24], "cpstatus": row[25]})

    except Exception as e:
        print(f"Error fetching redemption issuance records: {e}")

    finally:
        if conndb:
            try:
                conndb.close()
            except Exception:
                pass  # ignore close errors

    return issuance


def createissuer(
        issid, issName, issAddress, issCity, issStates, issCountry, issPincode, issPhoneno, issEmail,
        issCreditrating, issCreditratingAgency, issAccountNumber, issBankName, issIfscCode, cpId, cpAmount,
        cpDiscountRate, cpIssueDate, cpMaturityDate, cpTenure, cpCurrency, cpIssuancePurpose, cptotalvalue,
        cppaymentfreq, cppaymentterms, cpstatus, background_tasks):

    conndb = None
    conn = None
    try:
        conndb = connfile.connectdb()
        conn = connfile.connectdb1()

        # Check if issuer already exists
        conndb.execute("SELECT COUNT(*) FROM issuance WHERE issid = %s", (issid,))
        result = conndb.fetchone()

        if result[0] == 0:
            # Insert new issuer
            sqlquery = """
                INSERT INTO issuance (
                    issid, issname, issaddress, isscity, issstates, isscountry, isspincode, issphoneno, 
                    issemail, isscreditrating, isscreditratingagency, issaccountnumber, issbankname, 
                    issifsccode, cpid, cpamount, cpdiscountrate, cpissuedate, cpmaturitydate, cptenure, cpcurrency, 
                    cpissuancepurpose, cptotalvalue, cppaymentfreq, cppaymentterms, cpstatus
                ) VALUES (
                    %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, 
                    %s
                ) RETURNING issid
            """
            cursor = conn.cursor()
            cursor.execute(sqlquery, (
                issid, issName, issAddress, issCity, issStates, issCountry, issPincode, issPhoneno, issEmail,
                issCreditrating, issCreditratingAgency, issAccountNumber, issBankName, issIfscCode, cpId, cpAmount,
                cpDiscountRate, cpIssueDate, cpMaturityDate, cpTenure, cpCurrency, cpIssuancePurpose, cptotalvalue,
                cppaymentfreq, cppaymentterms, cpstatus
            ))
            issid = cursor.fetchone()[0]
            conn.commit()
            background_tasks.add_task(
                email.send_system_email,
                recipient_email=issEmail,
                event="create_issuance",
                user_name=f"{issName}",
                org_name=f"{issName}",
                cpid=cpId,
                newcpid="",
                redemption_type="",
                cpstatus=cpstatus,
                reason="New Issuance created"
            )
            return issid
        else:
            return "Issuer already exists"

    except (Exception, psycopg2.Error) as error:
        print("Error in update operation", error)
    except Exception as ex:
        print("Error: ", ex)
    finally:
        if conndb:
            conndb.close()
        if conn:
            conn.close()



def updateissuer(
        issid, issName, issAddress, issCity, issStates, issCountry, issPincode, issPhoneno, issEmail,
        issCreditrating, issCreditratingAgency, issAccountNumber, issBankName, issIfscCode, cpId, cpAmount,
        cpDiscountRate, cpIssueDate, cpMaturityDate, cpTenure, cpCurrency, cpIssuancePurpose, cptotalvalue,
        cppaymentfreq, cppaymentterms, cpstatus, background_tasks
):
    orgupdtext = ""
    cursor = None
    conn = connfile.connectdb1()

    try:
        sqlquery = """
            UPDATE issuance SET issname = %s, issaddress = %s, isscity = %s, issstates = %s, isscountry = %s,
                isspincode = %s, issphoneno = %s, issemail = %s, isscreditrating = %s, isscreditratingagency = %s,
                issaccountnumber = %s, issbankname = %s, issifsccode = %s, cpid = %s, cpamount = %s,
                cpdiscountrate = %s, cpissuedate = %s, cpmaturitydate = %s, cptenure = %s,
                cpcurrency = %s, cpissuancepurpose = %s,  cptotalvalue = %s, cppaymentfreq = %s, cppaymentterms = %s,
                cpstatus = %s
            WHERE issid = %s
        """
        cursor = conn.cursor()
        cursor.execute(sqlquery, (
            issName, issAddress, issCity, issStates, issCountry, issPincode, issPhoneno, issEmail,
            issCreditrating, issCreditratingAgency, issAccountNumber, issBankName, issIfscCode, cpId, cpAmount,
            cpDiscountRate, cpIssueDate, cpMaturityDate, cpTenure, cpCurrency, cpIssuancePurpose, cptotalvalue,
            cppaymentfreq, cppaymentterms, cpstatus, issid
        ))
        count = cursor.rowcount
        orgupdtext = f"Issuer updated successfully. Rows affected: {count}"
        conn.commit()
        background_tasks.add_task(
            email.send_system_email,
            recipient_email=issEmail,
            event="update_issuance",
            user_name=f"{issName}",
            org_name=f"{issName}",
            cpid=cpId,
            newcpid="",
            redemption_type="",
            cpstatus=cpstatus,
            reason="Issuance Updated"
        )
    except (Exception, psycopg2.Error) as error:
        print("Error in update operation", error)
    except Exception as ex:
        orgupdtext = f"Error: {ex}"
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()


    return orgupdtext


def deleteissuer(issid):
    issdeltext = ""
    cursor = None

    conn = connfile.connectdb1()
    try:
        sqlquery = "delete from issuance where issid = " + issid + ""
        print(sqlquery)
        conn.autocommit = True
        cursor = conn.cursor()
        cursor.execute(sqlquery)
        count = cursor.rowcount
        # print(count)
        conn.commit

        issdeltext = str(count) + " Issuance removed"
    except Exception as ex:
        issdeltext = "Error: {}" + format(ex)

    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()
    return issdeltext

def updatecpstatus(cpid, status, background_tasks):
    issdeltext = ""
    cursor = None

    conn = connfile.connectdb1()
    try:
        # update status
        sqlquery = "Update issuance set cpstatus = '" + str.strip(status) + "' where trim(cpid) = '" + str.strip(cpid) + "'"
        print(sqlquery)
        conn.autocommit = True
        cursor = conn.cursor()
        cursor.execute(sqlquery)
        count = cursor.rowcount
        issuance = []
        issuance = getcpdata(cpid)
        if issuance:
            iss_name = issuance[0]["issName"]
            iss_email = issuance[0]["issEmail"]
        background_tasks.add_task(
            email.send_system_email,
            recipient_email=iss_email,
            event="status_change",
            user_name=f"{iss_name}",
            org_name=f"{iss_name}",
            cpid=cpid,
            newcpid="",
            redemption_type="",
            cpstatus=status,
            reason="Issuance status changed"
        )
        return count
        issdeltext = str(count) + " cp status updated"
    except Exception as ex:
        issdeltext = "Error: {}" + format(ex)
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()

    return issdeltext