from app.config import connfile
from datetime import date, timedelta
import datetime
import psycopg2

from app.endpoints import email
from app.endpoints.investor import getinvestordetails
from app.services import investorsrv
from app.services import issuancesrv
from app.services import organizationsrv


def getredid():
    conndbid = None
    try:
        conndbid = connfile.connectdb()
        sqlqueryid = "select MAX(REPLACE(redid, 'RED/2024-25/', '')::integer) as redid from redemption"
        print(sqlqueryid)
        conndbid.execute(sqlqueryid)
        rowsid = conndbid.fetchone()
        print(rowsid[0])
        redid = 0
        if (str(rowsid[0]) == "None"):
            redid = 1
        else:
            redid = str(rowsid[0] + 1)
        return redid
    except Exception as e:
        print(f"Error fetching redemptionid: {e}")
        return None
    finally:
        if conndbid:
            conndbid.close()

def getinvdetails(cpid):
    conndbid = None
    try:
        invdata = []
        conndbid = connfile.connectdb()
        sqlqueryid = "select * from investorsub a, organization b where a.invid = b.orgid and trim(cpid) = '" + str.strip(cpid) + "'"
        print(sqlqueryid)
        conndbid.execute(sqlqueryid)
        rows = conndbid.fetchall()
        for row in rows:
            invdata.append(
                {"invid": row[0], "invtype": row[1], "invname": row[2], "invkycstatus": row[3],
                 "invaccountnumber": row[4], "invbankname": row[5], "invifsccode": row[6],
                 "invsubamt": row[7], "invcurrency": row[8],
                 "invnotes": row[9], "invcpid": row[10], "assetid": row[11], "email": row[17], "address": row[18],
                 "city": row[19], "state": row[20], "country": row[21], "pincode": row[22], "phoneno": row[23]})
        print(invdata)
        return invdata
    except Exception as e:
        print(f"Error fetching investor details: {e}")
        return None
    finally:
        if conndbid:
            conndbid.close()

def getmaxredid():
    conndbid = None
    try:
        conndbid = connfile.connectdb()
        sqlqueryid = "select MAX(REPLACE(redid, 'RED/2024-25/', '')::integer) as redid from redemption"
        print(sqlqueryid)
        conndbid.execute(sqlqueryid)
        rowsid = conndbid.fetchone()
        print(rowsid[0])
        redid = 0
        if (str(rowsid[0]) == "None"):
            redid = 1
        else:
            redid = str(rowsid[0] + 1)
        return redid
    except Exception as e:
        print(f"Error fetching next redid: {e}")
        return None
    finally:
        if conndbid:
            conndbid.close()

def getredid(redid):
    conndb = None
    try:
        redemption = []
        conndb = connfile.connectdb()
        conndb.execute("select * from redemption where redid = '" + redid + "'")
        rows = conndb.fetchall()
        for row in rows:
            # status = row[7]
            # print(status)
            # if status == 'Active':

                redemption.append(
                    {"redid": row[0], "cpid": row[1], "redamount": row[2], "reddate": row[3],
                     "redinvpayconf": row[4]})
        return redemption
    except Exception as e:
        print(f"Error fetching next redid: {e}")
        return None
    finally:
        if conndb:
            conndb.close()

def getreddetails(cpid):
    conndb = None
    try:
        redemption = []
        conndb = connfile.connectdb()
        conndb.execute("select * from redemption where trim(cpid) = '" + str.strip(cpid) + "'")
        rows = conndb.fetchall()
        for row in rows:
            # status = row[7]
            # print(status)
            # if status == 'Active':

                redemption.append(
                    {"redid": str(row[0]), "cpid": str(row[1]), "redamount": str(row[2]), "reddate": str(row[3]),
                    "redstatus": str(row[4]), "redpenalty": str(row[5]),
                    "redfinamount": str(row[6]), "redtransferinvid": str(row[7]), "redtransferamt": str(row[8]),
                     "redtransfercpid": str(row[9]), "redtype": str(row[10]), "redmaturitydate": str(row[11])
                     })
        return redemption
    except Exception as e:
        print(f"Error fetching next redid: {e}")
        return None
    finally:
        if conndb:
            conndb.close()


def listred():
    conndb = None
    try:
        redemption = []
        conndb = connfile.connectdb()
        conndb.execute("select * from redemption")
        rows = conndb.fetchall()
        for row in rows:
            redemption.append(
                {"redid": row[0], "cpid": row[1], "redamount": row[2], "reddate": row[3],
                     "redinvpayconf": row[4]})
        return redemption
    except Exception as e:
        print(f"Error fetching next redid: {e}")
        return None
    finally:
        if conndb:
            conndb.close()

def getinvred(cpid):
    conndb = None
    try:
        invdata = []
        conndb = connfile.connectdb()
        print(cpid)
        conndb.execute("select * from investorsub where trim(cpid) = '" + cpid + "'")
        rows = conndb.fetchall()
        for row in rows:
            invdata.append(
                {"invid": row[0], "invtype": row[1], "invname": row[2], "invkycstatus": row[3],
                     "invaccountnumber": row[4], "invbankname": row[5], "invifsccode": row[6],
                 "invsubamt": row[7],"invcurrency": row[8],
                 "invnotes": row[9],"invcpid": row[10], "assetid": row[11]})
        print(invdata)
        return invdata
    except Exception as e:
        print(f"Error fetching next redid: {e}")
        return None
    finally:
        if conndb:
            conndb.close()

def createredemption(redid, cpid, redamount, reddate, redstatus,
                     redpenalty, redfinamount, redtransferinvid, redtransferamt, redmaturitydate, redtransfercpid, redtype, background_tasks):
    conndb = None
    conn = None
    conncpid = None
    try:
        conndb = connfile.connectdb()
        conn = connfile.connectdb1()
        conncpid = connfile.connectdb()
        issuance = []
        # redid = getmaxredid()
        print("redid" + redid)

        # Check if redemption already exists
        conndb.execute("SELECT COUNT(*) FROM redemption WHERE redid = %s", (redid,))
        result = conndb.fetchone()

        if result[0] == 0:
            print(redmaturitydate + "maturitydate")
            if redmaturitydate == '0' or redmaturitydate == '':
                redmaturitydate = '01/01/1900'

            sqlquery = "INSERT INTO redemption(redid, cpid, redamount, reddate, redstatus, redpenalty,"
            sqlquery += " redfinamount, redtransferinvid, redtransferamt, redmaturitydate, redtransfercpid, redtype)"
            sqlquery += " VALUES ('" + str(redid) + "','" + str(cpid) + "', '" + str(redamount) + "',"
            sqlquery += "'" + reddate + "', '" + str(redstatus) + "', '" + str(redpenalty) + "',"
            sqlquery += "'" + redfinamount + "', '" + str(redtransferinvid) + "', '" + str(redtransferamt) + "',"
            sqlquery += "'" + redmaturitydate + "', '" + str(redtransfercpid) + "', '" + str(redtype) + "'"
            sqlquery += ") RETURNING redid"
            print(sqlquery)
            conn.autocommit = True
            cursor = conn.cursor()
            cursor.execute(sqlquery)
            count = cursor.rowcount
            redid = cursor.fetchone()[0]
            conn.commit

            # if redtype in ("Transfer", "Partial"):
            #
            #     sqlquerynewcp = "select * from issuance where trim(cpid) = '" + str.strip(cpid) + "'"
            #     conncpid.execute(sqlquerynewcp)
            #     rowscp = conncpid.fetchall()
            #     for rowcp in rowscp:
            #
            #         print('here')
            #         result = calculate_cptotalvalue(redtransferamt, str(rowcp[16]), reddate, str(rowcp[18]))
            #         ###########Create new cpid ##############
            #         # conndbissid = connfile.connectdb()
            #         issid = issuancesrv.getissid()
            #         print(issid)
            #         print(redtransfercpid)
            #         three_digit_num = str(issid).zfill(3)
            #         new_issid = f"ISS{three_digit_num}"
            #         print(new_issid)
            #
            #
            #         sqlquery = "INSERT INTO issuance(issid, issname, issaddress, isscity, issstates, isscountry, isspincode, issphoneno, "
            #         sqlquery += "issemail, isscreditrating, isscreditratingagency, issaccountnumber, issbankname, "
            #         sqlquery += " issifsccode, cpid, cpamount, cpdiscountrate, cpissuedate, cpmaturitydate, cptenure, "
            #         sqlquery += " cpcurrency, cpissuancepurpose, cptotalvalue, cppaymentfreq, cppaymentterms, cpstatus)"
            #         sqlquery += " VALUES ('" + str(new_issid) + "','" + str(rowcp[1]) + "', '" + str( rowcp[2]) + "',"
            #         sqlquery += "'" + rowcp[3] + "', '" + str(rowcp[4]) + "', '" + str(rowcp[5]) + "',"
            #         sqlquery += "'" + rowcp[6] + "', '" + str(rowcp[7]) + "', '" + rowcp[8] + "',"
            #         sqlquery += "'" + rowcp[9] + "', '" + str(rowcp[10]) + "', '" + str(rowcp[11]) + "',"
            #         sqlquery += "'" + rowcp[12] + "', '" + str(rowcp[13]) + "', '" + str(redtransfercpid) + "',"
            #         sqlquery += "'" + redtransferamt + "', '" + str(rowcp[16]) + "', '" + reddate + "',"
            #         sqlquery += "'" + str(rowcp[18]) + "', '" + str(rowcp[19]) + "', '" + str(rowcp[20]) + "',"
            #         sqlquery += "'" + str(rowcp[21]) + "', '" + str(result) + "', '" + str(rowcp[23]) + "',"
            #         sqlquery += "'" + str(rowcp[24]) + "', '" + str(rowcp[25]) + "'"
            #         sqlquery += ") RETURNING issid"
            #         print(sqlquery)
            #         conn.autocommit = True
            #         cursor = conn.cursor()
            #         cursor.execute(sqlquery)
            #         count = cursor.rowcount
            #         issid = cursor.fetchone()[0]
            #         conn.commit
            #
            #     ###########Create nsubscription for new cp##############
            #     print(redtransferinvid)
            #
            #     investorstub = investorsrv.getinvestordetails(cpid)
            #
            #     print(investorstub)
            #     for item in investorstub:
            #         print(item['invType'])
            #         sqlquery = " INSERT INTO investorsub(invid, invtype, invname,  "
            #         sqlquery += " invsubscriptionamt, invcurrency, invnotes, cpid, invstatus)"
            #         sqlquery += " VALUES ('" + str(redtransferinvid) + "','" + item['invType'] + "', '" + item['invName'] + "',"
            #         sqlquery += "'" + str(item['invSubscriptionAmt']) + "', '" + str(item['invCurrency']) + "',"
            #         sqlquery += "'" + str(item['invNotes']) + "', '" + str(redtransfercpid) + "', 'Requested'"
            #         sqlquery += ") RETURNING invid"
            #         print(sqlquery)
            #         conn.autocommit = True
            #         cursor = conn.cursor()
            #         cursor.execute(sqlquery)
            #         count = cursor.rowcount
            #         invid = cursor.fetchone()[0]
            #         conn.commit


            # update status
            sqlquery = "Update issuance set cpstatus = 'Redemption' where trim(cpid) = '" + str.strip(cpid) + "'"
            print(sqlquery)
            conn.autocommit = True
            cursor = conn.cursor()
            cursor.execute(sqlquery)
            count = cursor.rowcount
            investor = []
            # investor = investorsrv.getinvestordetails(cpid)
            # if investor:
            #     orgname = investor[0]["orgname"]
            #     org_email = investor[0]["email"]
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
                newcpid=redtransfercpid,
                redemption_type=redtype,
                cpstatus=redstatus,
                reason="Redemption created"
            )
            return redid

        else:
            return "Redemption already exists"

    except (Exception, psycopg2.Error) as error:
        print("Error in update operation", error)
    except Exception as ex:
        print("Error: ", ex)
    finally:
        if conndb:
            conndb.close()
        if conn:
            conn.close()
        if conncpid:
            conncpid.close()


def updateredemption(
        redid, cpid, redamount, reddate, redstatus, redinvpayconf
):
    orgupdtext = ""
    conn = connfile.connectdb1()

    try:
        sqlquery = """
            UPDATE redemption SET cpid = %s, redamount = %s, reddate = %s, redstatus = %s,
                redinvpayconf = %s WHERE redid = %s
        """
        cursor = conn.cursor()
        cursor.execute(sqlquery, (
            cpid, redamount, reddate, redstatus, redinvpayconf, redid
        ))
        count = cursor.rowcount
        orgupdtext = f"Redemption updated successfully. Rows affected: {count}"
        conn.commit()

    except (Exception, psycopg2.Error) as error:
        print("Error in update operation", error)
    except Exception as ex:
        orgupdtext = f"Error: {ex}"

    return orgupdtext

def createnewcp(redtransferamt, reddate, redtype, redtransfercpid, redtransferinvid, cpid, assetid, background_tasks):
    conndb = None
    conn = None
    conncpid = None
    try:
        invdet = organizationsrv.getorg(redtransferinvid)
        print(invdet)
        redtransferinvtype = invdet[0]["coresector"]
        redtransferinvname = invdet[0]["orgname"]
        print(redtransferinvname + " " + redtransferinvtype)
        conndb = connfile.connectdb()
        conn = connfile.connectdb1()
        conncpid = connfile.connectdb()
        issuance = []

        sqlquerynewcp = "select * from issuance where trim(cpid) = '" + str.strip(cpid) + "'"
        conncpid.execute(sqlquerynewcp)
        rowscp = conncpid.fetchall()
        for rowcp in rowscp:
            print('here')
            print(str(rowcp[16]))
            print(redtransferamt)
            print(reddate)
            print(str(rowcp[18]))
            result = calculate_cptotalvalue(redtransferamt, str(rowcp[16]), reddate, str(rowcp[18]))
            print(str(result) + "   result")

            ###########Create new cpid ##############
            # conndbissid = connfile.connectdb()
            issid = issuancesrv.getissid()
            print(issid)
            print(redtransfercpid)
            three_digit_num = str(issid).zfill(3)
            new_issid = f"ISS{three_digit_num}"
            print(new_issid)

            sqlquery = "INSERT INTO issuance(issid, issname, issaddress, isscity, issstates, isscountry, isspincode, issphoneno, "
            sqlquery += "issemail, isscreditrating, isscreditratingagency, issaccountnumber, issbankname, "
            sqlquery += " issifsccode, cpid, cpamount, cpdiscountrate, cpissuedate, cpmaturitydate, cptenure, "
            sqlquery += " cpcurrency, cpissuancepurpose, cptotalvalue, cppaymentfreq, cppaymentterms, cpstatus)"
            sqlquery += " VALUES ('" + str(new_issid) + "','" + str(rowcp[1]) + "', '" + str(rowcp[2]) + "',"
            sqlquery += "'" + rowcp[3] + "', '" + str(rowcp[4]) + "', '" + str(rowcp[5]) + "',"
            sqlquery += "'" + rowcp[6] + "', '" + str(rowcp[7]) + "', '" + rowcp[8] + "',"
            sqlquery += "'" + rowcp[9] + "', '" + str(rowcp[10]) + "', '" + str(rowcp[11]) + "',"
            sqlquery += "'" + rowcp[12] + "', '" + str(rowcp[13]) + "', '" + str(redtransfercpid) + "',"
            sqlquery += "'" + redtransferamt + "', '" + str(rowcp[16]) + "', '" + reddate + "',"
            sqlquery += "'" + str(rowcp[18]) + "', '" + str(rowcp[19]) + "', '" + str(rowcp[20]) + "',"
            sqlquery += "'" + str(rowcp[21]) + "', '" + str(result) + "', '" + str(rowcp[23]) + "',"
            sqlquery += "'" + str(rowcp[24]) + "', '" + str(rowcp[25]) + "'"
            sqlquery += ") RETURNING issid"
            print(sqlquery)
            conn.autocommit = True
            cursor = conn.cursor()
            cursor.execute(sqlquery)
            count = cursor.rowcount
            issid = cursor.fetchone()[0]
            conn.commit

            ###########Create nsubscription for new cp##############
            print(redtransferinvid)

            sqlquery = " INSERT INTO investorsub(invid, invtype, invname,  "
            sqlquery += " invsubscriptionamt, invcurrency, invnotes, cpid, invstatus, assetid)"
            sqlquery += " VALUES ('" + str(redtransferinvid) + "','" + redtransferinvtype + "', '" + redtransferinvname + "',"
            sqlquery += "'" + str(result) + "', '" + str(rowcp[20]) + "',"
            sqlquery += "'" + redtype + " CP', '" + str(redtransfercpid) + "', 'Requested', '" + assetid + "'"
            sqlquery += ") RETURNING invid"
            print(sqlquery)
            conn.autocommit = True
            cursor = conn.cursor()
            cursor.execute(sqlquery)
            count = cursor.rowcount
            invid = cursor.fetchone()[0]
            conn.commit
            investor = []
            # investor = getinvestordetails(redtransfercpid)
            # investor = investorsrv.getinvestordetails(redtransfercpid)
            # if investor:
            #     orgname = investor[0]["invName"]
            #     org_email = investor[0]["email"]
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
                cpid=redtransfercpid,
                newcpid="",
                redemption_type="",
                cpstatus="Subscription",
                reason="New Subscription created from Redemption")
            return "Issuance and Subscription inserted for CPID " + redtransfercpid

    except (Exception, psycopg2.Error) as error:
        print("Error in update operation", error)
    except Exception as ex:
        print("Error: ", ex)
    finally:
        if conndb:
            conndb.close()
        if conn:
            conn.close()
        if conncpid:
            conncpid.close()


def updateredstatus(cpid: str, redstatus: str):
    orgupdtext = ""

    conn = None
    cursor = None
    try:
        conn = connfile.connectdb1()
        sqlquery = "Update  redemption set redstatus = '" + redstatus + "'"
        sqlquery += " where trim(cpid) = '" + str.strip(cpid) + "'"

        print(sqlquery)
        conn.autocommit = True
        cursor = conn.cursor()
        cursor.execute(sqlquery)
        count = cursor.rowcount
        orgupdtext = "InvId: " + str(count)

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

def deleteredemption(redid):
    red_del_text = ""

    conn = None
    cursor = None
    try:
        conn = connfile.connectdb1()
        sqlquery = "DELETE FROM redemption WHERE redid = %s"
        print(sqlquery)
        conn.autocommit = True
        cursor = conn.cursor()
        cursor.execute(sqlquery, (redid,))
        count = cursor.rowcount
        conn.commit()
        red_del_text = str(count) + " Redemption removed"

    except Exception as ex:
        red_del_text = "Error: {}".format(ex)
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()

    return red_del_text







from datetime import datetime


def parse_date(date_str):
    date_str = str(date_str).split(" ")[0]   # strip time part if exists
    for fmt in ("%d/%m/%Y", "%Y-%m-%d"):
        try:
            return datetime.strptime(date_str, fmt)
        except ValueError:
            continue
    raise ValueError(f"Unrecognized date format: {date_str}")


def calculate_cptotalvalue(amount, rate, issue_date, maturity_date, base=365):

    # clean values
    amount = float(str(amount).replace(",", ""))
    rate = float(rate)

    # parse dates
    issue_dt = parse_date(issue_date)
    maturity_dt = parse_date(maturity_date)

    tenure_days = (maturity_dt - issue_dt).days
    if tenure_days <= 0:
        raise ValueError("Maturity date must be after issue date")

    fraction = tenure_days / base
    interest = amount * (rate / 100) * fraction
    total = amount + interest

    return round(total, 2)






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







# def calculate_cptotalvalue(partialAmount, interestRate, redemptionDate, maturityDate):
#     partial_amt = float(partialAmount)
#     rate = float(interestRate) / 100
#     dayCountBase = 365
#     # print(dayCountBase)
#     def parse_date(date_str):
#         date_str = date_str.split(" ")[0]
#         for fmt in ("%d/%m/%Y", "%Y-%m-%d"):
#             try:
#                 return datetime.strptime(date_str, fmt)
#             except ValueError:
#                 continue
#         raise ValueError(f"Date format not recognized: {date_str}")
#
#     # Convert both dates robustly
#     red_dt = parse_date(redemptionDate)
#     mat_dt = parse_date(maturityDate)
#     # print(red_dt)
#     # print(mat_dt)
#     # Remaining tenure (days)
#     remaining_days = (mat_dt - red_dt).days
#     tenure_years = round(remaining_days / dayCountBase, 2)
#
#     # Interest loss (discount for remaining period)
#     discount_interest = partial_amt * rate * tenure_years
#
#     # Final partial amount (no penalty)
#     final_partial_amt = partial_amt + discount_interest
#
#     return round(final_partial_amt, 2)


# def calculate_cptotalvalue(partialAmount, interestRate, redemptionDate, maturityDate):
#     partial_amt = float(partialAmount)
#     rate = float(interestRate) / 100
#     base = 365
#
#     def parse_date(date_str):
#         date_str = date_str.split(" ")[0]
#         for fmt in ("%d/%m/%Y", "%Y-%m-%d"):
#             try:
#                 return datetime.strptime(date_str, fmt)
#             except:
#                 pass
#         raise ValueError("Invalid date: " + date_str)
#
#     red = parse_date(redemptionDate)
#     mat = parse_date(maturityDate)
#
#     remaining_days = (mat - red).days
#     if remaining_days < 0:
#         return 0
#
#     fraction = remaining_days / base
#     discount_interest = partial_amt * rate * fraction
#     final_amount = partial_amt - discount_interest
#
#     return round(final_amount, 2)
