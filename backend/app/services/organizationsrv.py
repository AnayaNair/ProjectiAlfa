from app.config import connfile
from datetime import date, timedelta
import datetime
import psycopg2
from app.endpoints import email

def getorgid():
    """Fetch next available orgid with prefix."""
    conndb = None
    try:
        conndb = connfile.connectdb()  # this is already a cursor
        sqlquery = """
            SELECT MAX(REPLACE(orgid, 'SF/2025-26/O/', '')::integer) AS max_orgid 
            FROM organization
        """
        print(sqlquery)
        conndb.execute(sqlquery)
        row = conndb.fetchone()

        max_id = row[0] if row and row[0] is not None else 0
        # next_id = max_id + 1
        return max_id
        # Return the full orgid with prefix
        # return f"SF/2025-26/O/{next_id}"

    except Exception as e:
        print(f"Error fetching next orgid: {e}")
        return None

    finally:
        if conndb:
            try:
                conndb.close()
            except Exception:
                pass


def getorgname(orgname):
    """Fetch next available orgid with prefix."""
    conndb = None
    try:
        conndb = connfile.connectdb()  # this is already a cursor
        sqlquery = "SELECT * FROM organization where LOWER(orgname) like '" + orgname.lower() + "%'"

        print(sqlquery)
        conndb.execute(sqlquery)
        row = conndb.fetchone()

        org_id = row[20] if row and row[20] is not None else 0
        # next_id = max_id + 1
        return org_id
        # Return the full orgid with prefix
        # return f"SF/2025-26/O/{next_id}"

    except Exception as e:
        print(f"Error fetching next orgid: {e}")
        return None

    finally:
        if conndb:
            try:
                conndb.close()
            except Exception:
                pass



def getorg(orgid):
    organization = []
    conndb = None
    try:
        conndb = connfile.connectdb()
        conndb.execute("select * from organization where orgid = '" + orgid + "'")
        rows = conndb.fetchall()
        for row in rows:
            # status = row[7]
            # print(status)
            # if status == 'Active':
            organization.append(
                {"orgname": row[0], "tradingnm": row[1], "email": row[2], "address": row[3], "city": row[4],
                 "state": row[5], "country": row[6], "pincode": row[7], "phoneno": row[8], "compwebsite": row[9],
                 "regno": row[10],
                 "noofyrsinop": str(row[11]), "annualrev": str(row[12]), "coresector": row[13],
                 "grossvalloandis": str(row[14]), "grossperfloand": str(row[15]),
                 "currsizeloan": str(row[16]), "expfundingamt": str(row[17]), "status": row[18], "orgid": row[20],
                 "prvkeystatus": row[23],
                 "orgkycstatus": str(row[25]), "orgaccountnumber": str(row[26]), "orgbankname": str(row[27]),
                 "orgifsccode": str(row[28])
                 })
        return organization
    except Exception as e:
        print(f"Error fetching organization details: {e}")
        return None

    finally:
        if conndb:
            try:
                conndb.close()
            except Exception:
                pass

def listorg():
    conndb = None
    try:
        organization = []
        conndb = connfile.connectdb()
        conndb.execute("select * from organization")
        rows = conndb.fetchall()
        for row in rows:
            # status = row[7]
            # print(status)
            # if status == 'Active':
            organization.append(
                {"orgname": row[0], "tradingnm": row[1], "email": row[2], "address": row[3], "city": row[4],
                 "state": row[5], "country": row[6], "pincode": row[7], "phoneno": row[8], "compwebsite": row[9],
                 "regno": row[10],
                 "noofyrsinop":  str(row[11]), "annualrev":  str(row[12]), "coresector": row[13],
                "grossvalloandis":  str(row[14]), "grossperfloand":  str(row[15]),
                 "currsizeloan":  str(row[16]), "expfundingamt":  str(row[17]), "status": row[18], "orgid": row[20], "prvkeystatus": row[23],
                 "orgkycstatus": str(row[25]), "orgaccountnumber": str(row[26]), "orgbankname": str(row[27]),
                 "orgifsccode": str(row[28])
                 })
        return organization
    except Exception as e:
        print(f"Error fetching list of organization: {e}")
        return None

    finally:
        if conndb:
            try:
                conndb.close()
            except Exception:
                pass


def listorgclient(org):
    conndb = None
    conndb1 = None
    print(org)
    organization = []
    try:
        conndb = connfile.connectdb()
        conndb.execute("select * from alfauser where username = '" + org + "'")
        rowsusr = conndb.fetchall()
        for rowusr in rowsusr:
            print(rowusr)
            conndb1 = connfile.connectdb()

            conndb1.execute("select * from organization where orgid = '" + str(rowusr[8]) + "'")
            print("select * from organization where orgid = '" + str(rowusr[8]) + "'")
            rows = conndb1.fetchall()
            for row in rows:
                # status = row[7]
                # print(row[1])
                # print(row)
                # if status == 'Active':
                #organization.append(
                #    {"orgname": row[0], "tradingnm": row[1], "email": row[2], "address": row[3], "city": row[4],
                 #    "state": row[5], "country": row[6], "pincode": row[7], "phoneno": row[8], "compwebsite": row[9],
                 #    "regno": row[10],
                 #    "noofyrsinop": row[11], "annualrev": row[12], "coresector": row[13], "grossvalloandis": row[14],
                 #    "grossperfloand": row[15],
                 #    "currsizeloan": row[16], "expfundingamt": row[17], "status": row[17], "orgid": row[20]})
                organization.append(
                {"orgname": row[0], "tradingnm": row[1], "email": row[2], "address": row[3], "city": row[4],
                 "state": row[5], "country": row[6], "pincode": row[7], "phoneno": row[8], "compwebsite": row[9],
                 "regno": row[10],
                 "noofyrsinop":  str(row[11]), "annualrev":  str(row[12]), "coresector": row[13],
                "grossvalloandis":  str(row[14]), "grossperfloand":  str(row[15]),
                 "currsizeloan":  str(row[16]), "expfundingamt":  str(row[17]), "status": row[18], "orgid": row[20],
                 "prvkeystatus": row[23],
                 "orgkycstatus": str(row[25]), "orgaccountnumber": str(row[26]), "orgbankname": str(row[27]),
                 "orgifsccode": str(row[28])})

        return organization

    except Exception as e:
        print(f"Error fetching list of organization: {e}")
        return None

    finally:
        if conndb:
            try:
                conndb.close()
            except Exception:
                pass
        if conndb1:
            try:
                conndb.close()
            except Exception:
                pass


def createorganization(orgid, orgname, tradingnm, orgemail, address, city, state, country, pincode, phoneno, compwebsite, regno,
                       noofyrsinop, annualrev, coresector, grossvalloandis, grossperfloand, currsizeloan, expfundingamt,
                       status, orgkycstatus, orgaccountnumber, orgbankname, orgifsccode, background_tasks):
    orgtxt = ""
    conndb = None
    try:
        conndb = connfile.connectdb()
        conn = connfile.connectdb1()
        conndb.execute("select count(*) from organization where orgname = '" + orgname.strip() + "'")
        result = conndb.fetchall()
        for res in result:
            print(str(res[0]))
            if res[0] == 0:
                orgtxt = "Organization not there"
                sqlquery = "INSERT INTO organization(orgid, orgname, tradingnm, email, address, city, state, country, pincode, phoneno, "
                sqlquery += "compwebsite, regno, noofyrsinop, annualrev, coresector, grossvalloandis,  grossperfloand, currsizeloan, "
                sqlquery += "expfundingamt, status,orgkycstatus, orgaccountnumber, orgbankname, orgifsccode)"
                sqlquery += " VALUES ('" + orgid + "','" + orgname + "', '" + tradingnm + "','" + orgemail + "', '" + address + "', "
                sqlquery += "'" + city + "', '" + state + "','" + country + "', '" + str(pincode) + "', "
                sqlquery += "'" + str(phoneno) + "', '" + compwebsite + "','" + regno + "', '" + str(
                    noofyrsinop) + "', "
                sqlquery += "'" + str(annualrev) + "', '" + str(coresector) + "','" + str(
                    grossvalloandis) + "', '" + str(grossperfloand) + "', "
                sqlquery += "'" + str(currsizeloan) + "', '" + str(expfundingamt) + "','" + str(status) + "', "
                sqlquery += "'" + str(orgkycstatus) + "', '" + str(orgaccountnumber) + "',  '" + str(orgbankname) + "', '" + str(orgifsccode) + "') RETURNING orgid"
                print(sqlquery)
                conn.autocommit = True
                cursor = conn.cursor()
                cursor.execute(sqlquery)
                count = cursor.rowcount
                conn.commit
                background_tasks.add_task(
                    email.send_system_email,
                    recipient_email=orgemail,
                    event="create_organization",
                    user_name=f"{orgname}",
                    org_name=f"{orgname}",
                    cpid="",
                    newcpid="",
                    redemption_type="",
                    cpstatus="",
                    reason="New Organization created"
                )
                orgtxt = cursor.fetchone()[0]
            else:
                orgtxt = "Organization present"
        return orgtxt

    except (Exception, psycopg2.Error) as error:
        print("Error in update operation", error)
    except Exception as ex:
        loading_text = "Error: {}" + format(ex)
    finally:
        if conndb:
            try:
                conndb.close()
            except Exception:
                pass









def updateorganization(orgid, tradingnm, orgemail, address, city, state, country, pincode, phoneno, compwebsite,
                       regno, noofyrsinop, annualrev, coresector, grossvalloandis, grossperfloand, currsizeloan,
                       expfundingamt, status, orgkycstatus, orgaccountnumber, orgbankname, orgifsccode, background_tasks):
    orgupdtext = ""
    now = date.today()
    conn = None
    cursor = None
    try:
        conn = connfile.connectdb1()
        # ###################### updating into table bill  #####################################
        sqlquery = "Update organization set tradingnm = '" + str(tradingnm) + "',"
        sqlquery += "email = '" + str(orgemail) + "', address = '" + str(address) + "',"
        sqlquery += "city = '" + str(city) + "', state = '" + str(state) + "', country = '" + str(country) + "', "
        sqlquery += "pincode = '" + str(pincode) + "', phoneno = '" + str(phoneno) + "', compwebsite = '" + str(
            compwebsite) + "',"
        sqlquery += " regno = '" + str(regno) + "' , noofyrsinop = '" + str(noofyrsinop) + "', annualrev = '" + str(
            annualrev) + "', "
        sqlquery += " coresector = '" + str(coresector) + "' , grossvalloandis = '" + str(
            grossvalloandis) + "', grossperfloand = '" + str(grossperfloand) + "', "
        sqlquery += " currsizeloan = '" + str(currsizeloan) + "' , expfundingamt = '" + str(
            expfundingamt) + "', status = '" + str(status) + "',  "
        sqlquery += "orgkycstatus = '" + str(orgkycstatus) + "', orgaccountnumber  = '" + str(orgaccountnumber) \
                    + "', orgbankname= '" + str(orgbankname) + "', orgifsccode= '" + str(orgifsccode) + "' "
        sqlquery += " where orgid ='" + str(orgid) + "'"

        print(sqlquery)
        conn.autocommit = True
        cursor = conn.cursor()
        cursor.execute(sqlquery)
        count = cursor.rowcount
        orgupdtext = "OrganizationId: " + str(count)
        background_tasks.add_task(
            email.send_system_email,
            recipient_email=orgemail,
            event="update_organization",
            user_name=f"{tradingnm}",
            org_name=f"{tradingnm}",
            cpid="",
            newcpid="",
            redemption_type="",
            cpstatus="",
            reason="Organization updated"
        )
        return orgupdtext

    except (Exception, psycopg2.Error) as error:
        print("Error in update operation", error)

    except Exception as ex:
        orgupdtext = "Error: {}" + format(ex)
    finally:
        if conn:
            conn.close()
        if cursor:
            cursor.close()

    # print(docinstext)


def deleteorganization(orgid: str):
    orgdeltext = ""
    conn = None
    cursor = None
    try:
        conn = connfile.connectdb1()
        sqlquery = "delete from organization where orgid = " + orgid + ""
        print(sqlquery)
        conn.autocommit = True
        cursor = conn.cursor()
        cursor.execute(sqlquery)
        count = cursor.rowcount
        # print(count)
        conn.commit

        orgdeltext = str(count) + " Organization removed"
        return orgdeltext
    except Exception as ex:
        orgdeltext = "Error: {}" + format(ex)

    finally:
        if conn:
            conn.close()
        if cursor:
            cursor.close()
