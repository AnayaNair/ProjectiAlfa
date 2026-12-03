from app.config import connfile
from datetime import date, timedelta
import datetime
import psycopg2
import os

from app.endpoints import email
from app.services import organizationsrv
from app.endpoints import organization


def getinvid():
    conndbid = None
    try:
        conndbid = connfile.connectdb()
        sqlqueryid = "select  max(invid) as invid from investorsub"
        print(sqlqueryid)
        conndbid.execute(sqlqueryid)
        rowsid = conndbid.fetchone()

        print(rowsid[0])
        invid = 0
        if (str(rowsid[0]) == "None"):
            invid = 1
        else:
            invid = str(rowsid[0] + 1)
        return invid
    except Exception as e:
        print(f"Error fetching next investorid: {e}")
        return None

    finally:
        if conndbid:
            conndbid.close()



def agreementstatus():
    conndbid = None
    try:
        conndbid = connfile.connectdb()
        sqlqueryid = "select cpid from investorsub where invstatus = 'Requested' and cpid not in "
        sqlqueryid += "(select cpid from agreement) union select cpid from agreement where status != 'COMPLETED'"
        print(sqlqueryid)
        conndbid.execute(sqlqueryid)
        rowsid = conndbid.fetchone()
        print(rowsid[0])
        status = "Not Taken"
        if (str(rowsid[0]) == "None"):
            status = "Not Taken"
        else:
            status = "PENDING"
        return status
    except Exception as e:
        print(f"Error fetching agreementstatus: {e}")
        return None

    finally:
        if conndbid:
            conndbid.close()

def getinv(invid):
    conndb = None
    try:
        investorsub = []
        conndb = connfile.connectdb()
        conndb.execute("select * from investorsub where invid = '" + invid + "'")
        rows = conndb.fetchall()
        for row in rows:
            # status = row[7]
            # print(status)
            # if status == 'Active':
                investorsub.append(
                    {"invId": row[0], "invType": row[1], "invName": row[2],
                     "invKycStatus": row[3],
                     "invAccountNumber": row[4], "invBankName": row[5], "invIfscCode": row[6],
                     "invSubscriptionAmt": row[7], "invCurrency": row[8],
                     "invNotes": row[9]})
        return investorsub
    except Exception as e:
        print(f"Error fetching investor: {e}")
        return None

    finally:
        if conndb:
            conndb.close()


def getinvestordetails(cpid):
    conndb = None
    try:
        investorsub = []
        conndb = connfile.connectdb()
        conndb.execute("select * from investorsub where trim(cpid) = '" + str.strip(cpid) + "'")
        rows = conndb.fetchall()
        for row in rows:
            # status = row[7]
            # print(status)
            # if status == 'Active':
                investorsub.append(
                    {"invId": row[0], "invType": row[1], "invName": row[2],
                     # "invKycStatus": row[3],
                     # "invAccountNumber": row[4], "invBankName": row[5], "invIfscCode": row[6],
                     "invSubscriptionAmt": row[7], "invCurrency": row[8],
                     "invNotes": row[9], "invStatus": row[12]})
        return investorsub
    except Exception as e:
        print(f"Error fetching investor details: {e}")
        return None

    finally:
        if conndb:
            conndb.close()



def listinv():
    conndb = None
    try:
        investorsub = []
        conndb = connfile.connectdb()
        conndb.execute("select * from investorsub")
        rows = conndb.fetchall()
        for row in rows:
            # status = row[7]
            # print(status)
            # if status == 'Active':
            investorsub.append(
                {"invId": row[0], "invType": row[1], "invName": row[2],
                     # "invKycStatus": row[3],
                     # "invAccountNumber": row[4], "invBankName": row[5], "invIfscCode": row[6],
                     # "invIfscCode": row[7],
                    "invSubscriptionAmt": row[8], "invCurrency": row[9],
                     "invNotes": row[10]})
        return investorsub
    except Exception as e:
        print(f"Error fetching list of investors: {e}")
        return None
    finally:
        if conndb:
            conndb.close()


def createinvestor(invId, invType, invName,
                   # invKycStatus, invAccountNumber, invBankName, invIfscCode,
        invSubscriptionAmt, invCurrency, invNotes, cpid, invstatus,assetid, signhash, background_tasks):
    conn = None
    conndb = None
    try:
        conndb = connfile.connectdb()
        conn = connfile.connectdb1()

        # Check if investor already exists
        conndb.execute("SELECT COUNT(*) FROM investorsub WHERE cpid = %s", (cpid,))
        result = conndb.fetchone()

        if result[0] == 0:
            # Insert new investor
            sqlquery = """
                INSERT INTO investorsub (
                    invid, invtype, invname, 
                    invsubscriptionamt, invcurrency, invnotes, cpid, invstatus, assetid, signhash
                ) VALUES (
                    %s, %s, %s, %s, %s, %s, %s, %s, %s, %s
                ) RETURNING invid
            """
            cursor = conn.cursor()
            cursor.execute(sqlquery, (
                invId, invType, invName,
                # invKycStatus, invAccountNumber, invBankName, invIfscCode,
                invSubscriptionAmt, invCurrency, invNotes, cpid, invstatus, assetid, signhash
            ))
            invId = cursor.fetchone()[0]
            conn.commit()


            # update status
            sqlquery = "Update issuance set cpstatus = 'Subscription' where cpid = '" + cpid + "'"
            print(sqlquery)
            conn.autocommit = True
            cursor = conn.cursor()
            cursor.execute(sqlquery)
            count = cursor.rowcount
            investor = []
            investor = getorgdetails(cpid)
            if investor:
                orgname = investor[0]["orgname"]
                org_email = investor[0]["email"]
            background_tasks.add_task(
                email.send_system_email,
                recipient_email=org_email,
                event="create_subscription",
                user_name=f"{orgname}",
                org_name=f"{orgname}",
                cpid=cpid,
                newcpid="",
                redemption_type="",
                cpstatus=invstatus,
                reason="New Subscription created"
            )
            return invId
        else:
            return "CPID already exists"

    except (Exception, psycopg2.Error) as error:
        print("Error in update operation", error)
    except Exception as ex:
        print("Error: ", ex)
    finally:
        if conndb:
            conndb.close()
        if conn:
            conn.close()

def updateinvestor(
        invid, invtype, invname,
        # invkycstatus, invaccountnumber, invbankname, invifsccode,
        invsubscriptionamt, invcurrency, invnotes, cpid, invstatus, background_tasks
):
    orgupdtext = ""

    conn = None
    cursor = None
    try:
        conn = connfile.connectdb1()
        sqlquery = """
            UPDATE investor SET invtype = %s, invname = %s, invsubscriptionamt = %s, invcurrency = %s,
                invnotes = %s, cpid = %s, invstatus = %s WHERE invid = %s
        """
        cursor = conn.cursor()
        cursor.execute(sqlquery, (
            invtype, invname,
            # invkycstatus, invaccountnumber, invbankname, invifsccode,
            invsubscriptionamt, invcurrency, invnotes, invid, cpid, invstatus
        ))
        count = cursor.rowcount
        orgupdtext = f"Investor updated successfully. Rows affected: {count}"
        conn.commit()
        investor = []
        # investor = getorg(invid)
        investor = []
        investor = getorgdetails(cpid)
        if investor:
            orgname = investor[0]["orgname"]
            org_email = investor[0]["email"]
        background_tasks.add_task(
            email.send_system_email,
            recipient_email=org_email,
            event="update_subscription",
            user_name=f"{orgname}",
            org_name=f"{orgname}",
            cpid=cpid,
            newcpid="",
            redemption_type="",
            cpstatus=invstatus,
            reason="Subscription updated"
        )
        return orgupdtext

    except (Exception, psycopg2.Error) as error:
        print("Error in update operation", error)
    except Exception as ex:
        orgupdtext = f"Error: {ex}"
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()



def updateinvestorstatus(cpid, invstatus, background_tasks):
    orgupdtext = ""

    conn = None
    try:
        conn = connfile.connectdb1()
        sqlquery = "Update  investorsub set invstatus = '" + invstatus + "'"
        sqlquery += " where trim(cpid) = '" + str.strip(cpid) + "'"

        print(sqlquery)
        conn.autocommit = True
        cursor = conn.cursor()
        cursor.execute(sqlquery)
        count = cursor.rowcount
        orgupdtext = "InvId: " + str(count)
        investor = []
        investor = []
        investor = getorgdetails(cpid)
        if investor:
            orgname = investor[0]["orgname"]
            org_email = investor[0]["email"]
        background_tasks.add_task(
            email.send_system_email,
            recipient_email=org_email,
            event="status_change",
            user_name=f"{orgname}",
            org_name=f"{orgname}",
            cpid=cpid,
            newcpid="",
            redemption_type="",
            cpstatus=invstatus,
            reason="Subscription status changed"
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




def deleteinvestor(invid):
    invdeltext = ""
    conn = None
    cursor = None
    try:
        conn = connfile.connectdb1()
        sqlquery = "delete from investorsub where invid = " + invid + ""
        print(sqlquery)
        conn.autocommit = True
        cursor = conn.cursor()
        cursor.execute(sqlquery)
        count = cursor.rowcount
        # print(count)
        conn.commit

        invdeltext = str(count) + " Investor Subscription removed"
        return invdeltext
    except Exception as ex:
        invdeltext = "Error: {}" + format(ex)
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()




async def save_pdf(file, pdfHash: str, cpId: str):
    save_dir = r"C:\SPEC Finance\Alfacreativeprj\agreementfiles"
    os.makedirs(save_dir, exist_ok=True)

    # today's date in YYYYMMDD format
    today_str = datetime.now().strftime("%Y%m%d")
    # new_filename = f"{cpId}-{today_str}.pdf"
    # Clean filename (replace / with _)
    safe_cpId = cpId.replace("/", "_")
    new_filename = f"{safe_cpId}-{today_str}.pdf"
    save_path = os.path.join(save_dir, new_filename)

    # read and save uploaded file
    file_bytes = await file.read()
    with open(save_path, "wb") as f:
        f.write(file_bytes)

    # update DB
    conn = connfile.connectdb1()
    sqlquery = "UPDATE investorsub SET signhash = %s WHERE TRIM(cpid) = %s"
    conn.autocommit = True
    cursor = conn.cursor()
    cursor.execute(sqlquery, (pdfHash, cpId))
    count = cursor.rowcount

    return {
        "status": "success",
        "filename": new_filename,
        "path": save_path,
        "pdf_hash": pdfHash,
        "updated_rows": count
    }



def getorgdetails(cpid):
    conndb = None
    try:
        investorsub = []
        conndb = connfile.connectdb()
        conndb.execute("select invid,orgid, orgname,email,cpid from investorsub a, organization b where a.invid = b.orgid and cpid = '" + cpid + "'")
        print("select invid,orgid, orgname,email,cpid from investorsub a, organization b where a.invid = b.orgid and cpid = '" + cpid + "'")
        rows = conndb.fetchall()
        for row in rows:
            # status = row[7]
            # print(status)
            # if status == 'Active':
                investorsub.append(
                    {"invId": row[0], "orgId": row[1], "orgname": row[2],
                     "email": row[3], "cpid": row[4]})
        print(investorsub)
        return investorsub
    except Exception as e:
        print(f"Error fetching investor: {e}")
        return None

    finally:
        if conndb:
            conndb.close()