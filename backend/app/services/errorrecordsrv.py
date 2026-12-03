from app.config import connfile
from datetime import date, timedelta
import datetime
import psycopg2


def geterrorid():
    conndbid = connfile.connectdb()
    sqlqueryid = "select MAX(REPLACE(errorid, 'ERR', '')::integer) as errorid from errorrecord"
    print(sqlqueryid)
    conndbid.execute(sqlqueryid)
    rowsid = conndbid.fetchone()
    print(rowsid[0])
    errorid = 0
    if (str(rowsid[0]) == "None"):
        errorid = 1
    else:
        errorid = str(rowsid[0] + 1)
    print(errorid)
    return errorid

def geterror(errorid):
    errorrec = []
    conndb = connfile.connectdb()
    conndb.execute("select * from errorrecord where errorid = '" + errorid.strip() + "'")
    rows = conndb.fetchall()
    for row in rows:
        # status = row[7]
        # print(status)
        # if status == 'Active':
            errorrec.append(
                {"errorid": row[0], "errordesc": row[1], "errorpage": row[2], "username": row[3], "createdate": str(row[4])
                 })
    return errorrec


def createerrorrecord(errorid, errordesc, errorpage, username):
    errorrec = ""
    now = date.today()
    try:
        conndb = connfile.connectdb()
        conn = connfile.connectdb1()
        conndb.execute("select count(*) from errorrecord where errorid = '" + errorid.strip() + "'")
        result = conndb.fetchall()
        for res in result:
            print(str(res[0]))
            if res[0] == 0:
                usertxt = "Error Record not there"
                sqlquery = "INSERT INTO errorrecord(errorid, errordesc, errorpage, username, createddate)"
                sqlquery += " VALUES ('" + str(errorid) + "','" + str(errordesc) + "', '"
                sqlquery += str(errorpage) + "', '" + username + "', '" + str(now) + "') RETURNING errorid"
                print(sqlquery)
                conn.autocommit = True
                cursor = conn.cursor()
                cursor.execute(sqlquery)
                count = cursor.rowcount
                conn.commit
                # usertxt = str(count)
                errorrec = cursor.fetchone()[0]
            else:
                errorrec = "User present"

    except (Exception, psycopg2.Error) as error:
        print("Error in update operation", error)
    except Exception as ex:
        loading_text = "Error: {}" + format(ex)

    return errorrec


def listerrorrec():
    user = []
    conndb = connfile.connectdb()
    conndb.execute("select * from errorrecord")
    rows = conndb.fetchall()
    for row in rows:
        # status = row[7]
        # print(status)
        # if status == 'Active':
        user.append(
            {"errorid": row[0], "errordesc": row[1], "errorpage": row[2], "username": row[3], "createdate": str(row[4])})
    return user