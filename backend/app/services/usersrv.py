from jose import jwt
from datetime import datetime, timedelta
from app.config import connfile
from random import choice
from app.services import emailsrv
from fastapi import BackgroundTasks

from datetime import datetime
from fastapi import HTTPException
from app.endpoints import email
import io, pyotp, qrcode
import psycopg2
import random
import base64


SECRET_KEY = "my_super_secret_key"
ALGORITHM = "HS256"


user_secrets = {}
def getuserid():
    conndbid = None

    try:
        conndbid = connfile.connectdb()
        sqlqueryid = "select MAX(REPLACE(userid, 'USR', '')::integer) as userid from alfauser"
        print(sqlqueryid)
        conndbid.execute(sqlqueryid)
        rowsid = conndbid.fetchone()
        print(rowsid[0])
        userid = 0
        if (str(rowsid[0]) == "None"):
            userid = 1
        else:
            userid = str(rowsid[0] + 1)
        print(userid)
        return userid
    except Exception as e:
        print(f"Error fetching next userid: {e}")
        return None

    finally:
        if conndbid:
            conndbid.close()

def getuserdetails(userid):
    conndb = None

    try:
        user = []
        conndb = connfile.connectdb()
        conndb.execute("select * from alfauser a, organization b where userid = '" + userid.strip() + "'  and  a.orgid = b.orgid")
        rows = conndb.fetchall()
        for row in rows:
            # "userpassword": str(row[3]),
                user.append(
                    {"userid": row[0], "usertype": row[1], "username": row[11], "useremail": str(row[2]),
                      "userstatus": str(row[4]),  "userrole": str(row[7]),
                     "orgid": str(row[8]), "userfirstname": str(row[9]), "userlastname": str(row[10]),
                     "orgname": str(row[12])
                     }
                )
        return user
    except Exception as e:
        print(f"Error fetching user details: {e}")
        return None

    finally:

        if conndb:
            conndb.close()






def createuser(userid, usertype, useremail, userpassword, userrole, userstatus, userorgid, userfirstname, userlastname, background_tasks):
    usertxt = ""
    username = userfirstname + ' ' + userlastname
    conndb = None
    conn = None

    try:
        conndb = connfile.connectdb()
        conn = connfile.connectdb1()
        conndb.execute("select count(*) from alfauser where useremail = '" + useremail.strip() + "'")
        result = conndb.fetchall()
        for res in result:
            print(str(res[0]))
            if res[0] == 0:
                usertxt = "User not there"
                sqlquery = "INSERT INTO alfauser(userid, usertype, useremail, userpassword, userrole, userstatus, orgid, userfirstname, userlastname, username)"
                sqlquery += " VALUES ('" + str(userid) + "','" + str(usertype) + "', '" + useremail + "', '" +  userpassword + "', "
                sqlquery += "'" + userrole + "', '" + userstatus + "', '" + userorgid + "', '" + userfirstname + "', '" + userlastname + "', '" + username + "') RETURNING userid"
                print(sqlquery)
                conn.autocommit = True
                cursor = conn.cursor()
                cursor.execute(sqlquery)
                count = cursor.rowcount
                conn.commit
                # usertxt = str(count)
                usertxt = cursor.fetchone()[0]

                ##################################email sending###############
                background_tasks.add_task(
                    email.send_system_email,
                    recipient_email=useremail,
                    event="create_user",
                    user_name=f"{username}",
                    org_name=f"{username}",
                    cpid="",
                    newcpid="",
                    redemption_type="",
                    cpstatus="",
                    reason="New User created"
                )


            else:
                usertxt = "User present"

    except (Exception, psycopg2.Error) as error:
        print("Error in update operation", error)
    except Exception as ex:
        loading_text = "Error: {}" + format(ex)
    finally:
        if conn:
            conn.close()
        if conndb:
            conndb.close()

    return usertxt

def updateuser(userid, usertype, useremail, userpassword, userrole, userstatus, orgid, userfirstname, userlastname, background_tasks):
    orgupdtext = ""
    username = userfirstname + ' ' + userlastname
    conn = None
    cursor = None
    try:
        conn = connfile.connectdb1()
        sqlquery = "Update  alfauser set usertype = '" + usertype + "', useremail = '" + useremail + "', "
        sqlquery += "userpassword = '" + userpassword + "', userrole = '" + userrole + "', "
        sqlquery += "userstatus = '" + userstatus + "', orgid = '" + orgid + "', "
        sqlquery += "userfirstname = '" + userfirstname + "', userlastname = '" + userlastname + "', "
        sqlquery += "username = '" + userfirstname + ' ' + userlastname + "' "
        sqlquery += " where trim(userid) = '" + str.strip(userid) + "'"

        print(sqlquery)
        conn.autocommit = True
        cursor = conn.cursor()
        cursor.execute(sqlquery)
        count = cursor.rowcount
        orgupdtext = "UserId: " + str(userid) + " and Count is " + str(count)
        background_tasks.add_task(
            email.send_system_email,
            recipient_email=useremail,
            event="create_user",
            user_name=f"{username}",
            org_name=f"{username}",
            cpid="",
            newcpid="",
            redemption_type="",
            cpstatus="",
            reason="User updated"
        )

    except (Exception, psycopg2.Error) as error:
        print("Error in update operation", error)
    except Exception as ex:
        orgupdtext = f"Error: {ex}"
    finally:
        if conn:
            conn.close()
        if cursor:
            cursor.close()

    return orgupdtext

def updatepassword(useremail, userpassword, background_tasks):
    orgupdtext = ""

    conn = None
    cursor = None
    try:
        conn = connfile.connectdb1()
        sqlquery = "Update  alfauser set  "
        sqlquery += "userpassword = '" + userpassword + "'"
        sqlquery += " where trim(useremail) = '" + str.strip(useremail) + "'"

        print(sqlquery)
        conn.autocommit = True
        cursor = conn.cursor()
        cursor.execute(sqlquery)
        count = cursor.rowcount
        orgupdtext = "UerEmail: " + str(useremail) + " and Count is " + str(count)

        background_tasks.add_task(
            email.send_system_email,
            recipient_email=useremail,
            event="create_user",
            user_name=f"{useremail}",
            org_name=f"{useremail}",
            cpid="",
            newcpid="",
            redemption_type="",
            cpstatus="",
            reason="Password is Changed"
        )

    except (Exception, psycopg2.Error) as error:
        print("Error in update operation", error)
    except Exception as ex:
        orgupdtext = f"Error: {ex}"
    finally:
        if conn:
            conn.close()
        if cursor:
            cursor.close()

    return orgupdtext

def listuser():
    conndb = None
    try:
        user = []
        conndb = connfile.connectdb()
        conndb.execute("select * from alfauser a, organization b where a.orgid = b.orgid")
        rows = conndb.fetchall()
        for row in rows:
            # status = row[7]
            # print(status)
            # if status == 'Active':
            user.append(
                {"userid": row[0], "usertype": row[1], "useremail": str(row[2]),
                 "userrole": str(row[7]), "userstatus": str(row[4]), "userfirstname": str(row[9]),
                 "userlastname": str(row[10]), "userorgname": str(row[12]), "username": str(row[11])
                 })
        return user
    except (Exception, psycopg2.Error) as error:
        print("Error in update operation", error)
    except Exception as ex:
        orgupdtext = f"Error: {ex}"
    finally:
        if conndb:
            conndb.close()



# ✅ Helper: generate secure random password
def generate_secure_password(length=10):
    chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()"
    return ''.join(choice(chars) for _ in range(length))





def send_reset_mail(request):
    email = request.email

    # 1️⃣ Generate new secure password
    new_password = generate_secure_password()

    # 2️⃣ (Optional) Update this new password in your DB securely
    # Example:
    # db.execute("UPDATE users SET password = :pwd WHERE email = :email", {"pwd": hash_pwd, "email": email})

    # 3️⃣ Send password mail
    sent = emailsrv.send_email(email, new_password)
    if not sent:
        raise HTTPException(status_code=500, detail="Failed to send email")
    else:
        conn = None
        cursor = None
        try:
            conn = connfile.connectdb1()
            sqlquery = "Update  alfauser set userpassword = '" + new_password + "'"
            sqlquery += " where trim(useremail) = '" + str.strip(email) + "'"
            print(sqlquery)
            conn.autocommit = True
            cursor = conn.cursor()
            cursor.execute(sqlquery)
            count = cursor.rowcount
        except (Exception, psycopg2.Error) as error:
            print("Error in update operation", error)
        except Exception as ex:
            orgupdtext = f"Error: {ex}"
        finally:
            if conn:
                conn.close()
            if cursor:
                cursor.close()

    return {"message": "Password reset successful", "email": email}



def getuser(useremail, userpassword):
    conndb = None
    try:
        user_list = []

        # Connect to DB
        conndb = connfile.connectdb()
        conndb.execute(
            """
            SELECT userid, usertype, useremail, userpassword, userstatus, userrole,
                   usercreateddate, usercreatedby, userfirstname, userlastname,
                   username, totp_secret, qr_scanned
            FROM alfauser
            WHERE useremail = %s AND userpassword = %s
            """,
            (useremail.strip(), userpassword)
        )
        rows = conndb.fetchall()

        if not rows:
            # No user found
            return [{
                "userid": "0",
                "usertype": "",
                "username": "",
                "useremail": "",
                "userrole": "",
                "userfirstname": "",
                "userlastname": "",
                "error": "Incorrect username or password"
            }]

        for row in rows:
            userid = row[0]
            usertype = row[1]
            email = row[2]
            userrole = row[5]
            firstname = row[8]
            lastname = row[9]
            username = row[10]
            totp_secret = row[11]
            qr_scanned = row[12]   # new column: 0 or 1 (or NULL)

            # Ensure totp_secret exists (server-side only)
            if not totp_secret:
                # generate stable uppercase Base32 secret and store in DB
                totp_secret = pyotp.random_base32().upper()
                conn_update = connfile.connectdb1()
                cursor = conn_update.cursor()
                cursor.execute(
                    "UPDATE alfauser SET totp_secret = %s WHERE useremail = %s",
                    (totp_secret, email)
                )
                conn_update.commit()
                cursor.close()
                conn_update.close()

            # Generate 2-digit session code (you keep this)
            session_code = random.randint(10, 99)
            conn_update2 = connfile.connectdb1()
            cursor2 = conn_update2.cursor()
            cursor2.execute(
                "UPDATE alfauser SET usersesscode = %s WHERE useremail = %s",
                (session_code, email)
            )
            conn_update2.commit()
            cursor2.close()
            conn_update2.close()

            # provisioning_uri default: None
            provisioning_uri = None
            qr_base64 = None

            # Treat common falsey values as not scanned
            qr_scanned_val = 0 if qr_scanned in (0, "0", None, False) else 1

            # Only produce provisioning URI + QR when user hasn't scanned before
            if qr_scanned_val == 0:
                totp = pyotp.TOTP(totp_secret)
                provisioning_uri = totp.provisioning_uri(name=email, issuer_name="CP Secure")

                qr_img = qrcode.make(provisioning_uri)
                buf = io.BytesIO()
                qr_img.save(buf, format="PNG")
                qr_base64 = base64.b64encode(buf.getvalue()).decode("utf-8")

            # IMPORTANT SECURITY: do NOT send totp_secret to client in production.
            user_list.append({
                "userid": userid,
                "usertype": usertype,
                "username": username,
                "useremail": email,
                "userrole": userrole,
                "userfirstname": firstname,
                "userlastname": lastname,
                "qr_code_base64": qr_base64,            # only present first time
                "qr_scanned": qr_scanned_val,           # 0 or 1
                "session_code": session_code,
                "totp_enabled": True,
                "user_provisioning_uri": provisioning_uri  # only present first time
            })

        return user_list

    except Exception as e:
        print(f"Error fetching user details: {e}")
        return None

    finally:
        if conndb:
            conndb.close()


def verify_2fa(useremail, token):
    conndb = None
    try:
        print(f"verify_2fa called for {useremail} token={token} at {datetime.utcnow().isoformat()}")
        conndb = connfile.connectdb()
        conndb.execute(
            "SELECT totp_secret, username, userrole FROM alfauser WHERE useremail = %s",
            (useremail.strip(),)
        )
        row = conndb.fetchone()

        if not row:
            raise HTTPException(status_code=404, detail="User not found")

        totp_secret, username, userrole = row
        if not totp_secret:
            raise HTTPException(status_code=400, detail="2FA not configured for this user")

        # Verify using pyotp with small window tolerance (1)
        totp = pyotp.TOTP(totp_secret)
        if not totp.verify(token, valid_window=1):
            raise HTTPException(status_code=401, detail="Invalid or expired 2FA code")

        # Mark QR as scanned (so QR will not be shown again)
        conn_update = connfile.connectdb1()
        cursor = conn_update.cursor()
        cursor.execute(
            "UPDATE alfauser SET qr_scanned = 1 WHERE useremail = %s",
            (useremail,)
        )
        conn_update.commit()
        cursor.close()
        conn_update.close()

        # Issue JWT token
        payload = {"sub": useremail, "exp": datetime.utcnow() + timedelta(hours=2)}
        jwt_token = jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

        return {
            "message": "2FA verified successfully",
            "token": jwt_token,   # frontend expects this field name
            "userEmail": useremail,
            "userName": username,
            "userrole": userrole
        }

    except HTTPException:
        raise
    except Exception as e:
        print(f"Error verifying 2FA: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")

    finally:
        if conndb:
            conndb.close()