import hashlib
from datetime import datetime
from urllib import request
from fastapi import UploadFile
from app.config import config
from app.config import connfile
import requests
import os
import re
import json



def getchannelid(channel):
    network = []
    link = config.configlink() + "getchannelid?channel=" + channel
    f = requests.get(link)
    print(f.text)
    out = []
    buff = []
    i = 0
    for c in f.text:
        if c == '\n':
            out.append(''.join(buff))
            buff = []
        else:
            buff.append(c)
    else:
        if buff:
            out.append(''.join(buff))

    for x in out:
        if i == 0:
            # y = x.split()
            # print(x)
            # z = y[2]
            # print(z)
            # print(z.find("currentBlockHash"))
            # print(z[z.find("currentBlockHash") - 1:len(z) -1])
            network.append({"lineno": i, "desc": x})

        i = i + 1

    return network

def createorg(orgid, orgname, privatekey, publickey):
    network = []
    conn = connfile.connectdb1()

    # Call your Java API with JSON (only publickey goes to Fabric)
    f = requests.post(
        config.configlink() + "createorg",
        json={
            "orgid": orgid,
            "orgname": orgname,
            "publickey": publickey
        }
    )


    data = json.loads(f.text)  # parse JSON string
    print(data)
    out = []

    buff = []
    i = 0
    for c in f.text:
        if c == '\n':
            out.append(''.join(buff))
            buff = []
        else:
            buff.append(c)
    else:
        if buff:
            out.append(''.join(buff))

    sqlquery = "Update organization set prvkey = '" + privatekey + "', pubkey = '" + publickey + "', prvkeystatus = 'UPDATED'  where trim(orgid) = '" + str.strip(orgid) + "'"

    print(sqlquery)
    conn.autocommit = True
    cursor = conn.cursor()
    cursor.execute(sqlquery)
    count = cursor.rowcount

    for x in out:
        network.append({"lineno": i, "desc": x})
        i = i + 1

    return network

def cpcreupdasset(assetid, issid, issname, cpid, invid, invname, issdate, matdate, cpstatus, reddate, curr, disrate,
                  cpamt, subamt, redamt, penalty, finamt, transamt, transcpid, redtype, pdfhash, channel, action):
    # http://localhost:8000/cprasset?astid=asset614&issid=iss986&issname=ICICI&cpid=CP878&invid=inv777
    # &invname=TESLA&issdate=01/01/2022&matdate=12/12/2024&cpst=Issuance&reddate=12/12/2024&curr=USD&disrate=6.5
    # &cpamt=2000000&subamt=2018564&redamt=2012458&channel=channel1&mode=Create
    conndbid = connfile.connectdb()
    conndbpdfhash = connfile.connectdb()
    conn = connfile.connectdb1()
    # For creating assetid

    if (action == 'Create'):
        assetno = 0

        sqlqueryid = "select  MAX(REPLACE(assetid, 'asset', '')::integer) as assetid from investorsub"

        print(sqlqueryid)
        conndbid.execute(sqlqueryid)
        rowsid = conndbid.fetchone()
        print(rowsid[0])
        if (str(rowsid[0]) == "None"):
            assetno = 2
        else:
            assetno = str(rowsid[0] + 1)

        assetid = ''
        assetid = 'asset' + str(assetno)
        print(assetid)

    else:
        pdfhash = ""
        sqlquerypdfhash = "select signhash from investorsub where trim(cpid) = '" + str.strip(cpid) + "'"
        print(sqlquerypdfhash)
        conndbpdfhash.execute(sqlquerypdfhash)
        rowspdfhash = conndbpdfhash.fetchone()
        print(rowspdfhash[0])
        if (str(rowspdfhash[0]) == "None"):
            pdfhash = ""
        else:
            pdfhash = str(rowspdfhash[0])


    network = []
    issnamechgd = issname.replace(" ", "")
    invnamechgd = invname.replace(" ", "")
    link = config.configlink() + "crudcp?assetID=" + assetid + "&issuerID=" + issid + "&issuerName=" + issnamechgd + "&cpID=" + cpid \
           + "&investorID=" + invid + "&investorName=" + invnamechgd + "&issueDate=" + issdate + "&maturityDate=" + matdate + "&cpStatus=" + cpstatus \
           + "&redemptionDate=" + reddate + "&currency=" + curr + "&discountRate=" + disrate + "&cpAmount=" + cpamt.replace("$","") \
           + "&subscriptionAmount=" + subamt.replace(
        "$", "") \
           + "&redemptionAmount=" + redamt.replace("$", "") + "&penalty=" + penalty + "&finalAmount=" + finamt.replace("$",
                                                                                                        "") + "&transferAmount=" + transamt.replace(
        "$", "") \
           + "&transferCpid=" + transcpid + "&redType=" + redtype + "&pdfHash=" + pdfhash + "&action=" + action.lower()


    try:
        f = requests.get(link, timeout=(5, 30))
        # f.raise_for_status()
        response_text = f.text
        print("✅ Response text:", response_text[:200])  # print first 200 chars
        # detect endorsement / simulation / chaincode errors
        error_markers = [
            "endorsement failure",
            "transaction returned with failure",
            "chaincode error",
            "already exists",
            "MVCC_READ_CONFLICT",
        ]
        # detect success even if HTTP 500 returned
        if "Chaincode invoke successful" in response_text:
            print("✅ Fabric chaincode executed successfully (ignoring HTTP 500)")
        else:
            f.raise_for_status()
        if any(marker.lower() in response_text.lower() for marker in error_markers):
            raise Exception(f"Blockchain execution failed: {response_text}")

    except requests.exceptions.Timeout:
        network.append({"lineno": 0, "desc": "Blockchain call failed: Request timed out"})
        print("⏳ Timeout occurred")
        return network
    except requests.exceptions.ConnectionError as e:
        network.append({"lineno": 0, "desc": f"Blockchain call failed: Connection error {str(e)}"})
        print("🚫 Connection error:", e)
        return network
    except requests.exceptions.HTTPError as e:
        network.append({"lineno": 0, "desc": f"Blockchain call failed: HTTP error {str(e)}"})
        print("⚠️ HTTP error:", e)
        return network
    except requests.exceptions.RequestException as e:
        network.append({"lineno": 0, "desc": f"Blockchain call failed: {str(e)}"})
        print("❌ General error:", e)
        return network

    # Split response into lines
    out = []
    buff = []
    i = 0
    for c in response_text:
        if c == '\n':
            out.append(''.join(buff))
            buff = []
        else:
            buff.append(c)
    else:
        if buff:
            out.append(''.join(buff))

    # Store each line with line number
    for x in out:
        network.append({"lineno": i, "desc": x})
        i = i + 1

    print(network)
    return network

def format_date(value):
    """Convert DB datetime or string to YYYY-MM-DD date string"""
    if value is None:
        return ""
    if isinstance(value, datetime):
        return value.strftime("%Y-%m-%d")
    try:
        return datetime.strptime(str(value), "%Y-%m-%d %H:%M:%S").strftime("%Y-%m-%d")
    except ValueError:
        return str(value)  # fallback if already clean

def newtransfercp(cpid):
    # http://localhost:8000/cprasset?astid=asset614&issid=iss986&issname=ICICI&cpid=CP878&invid=inv777
    # &invname=TESLA&issdate=01/01/2022&matdate=12/12/2024&cpst=Issuance&reddate=12/12/2024&curr=USD&disrate=6.5
    # &cpamt=2000000&subamt=2018564&redamt=2012458&channel=channel1&mode=Create
    conndbid = connfile.connectdb()
    conn = connfile.connectdb1()
    # For creating assetid

    assetno = 0

    sqlqueryid = "select  MAX(REPLACE(assetid, 'asset', '')::integer) as assetid from investorsub"

    print(sqlqueryid)
    conndbid.execute(sqlqueryid)
    rowsid = conndbid.fetchone()
    print(rowsid[0])
    if (str(rowsid[0]) == "None"):
        assetno = 2
    else:
        assetno = str(rowsid[0] + 1)

    assetid = ''
    assetid = 'asset' + str(assetno)
    print(assetid)

    network = []

    cursor = None

    try:
        # connectdb() returns a cursor directly
        cursor = connfile.connectdb()
        # Use parameterized query to prevent SQL injection
        sql_query = "SELECT * FROM issuance a, investorsub b WHERE a.cpid = b.cpid and TRIM(a.cpid) = %s"
        cursor.execute(sql_query, (cpid.strip(),))
        rows = cursor.fetchall()

        for row in rows:
            issnamechgd = str(row[1]).replace(" ", "")
            invnamechgd = str(row[28]).replace(" ", "")
            issdatechgd = format_date(row[17])
            matdatechgd = format_date(row[18])
            link = config.configlink() + "cprasset?astid=" + assetid + "&issid=" + str(row[0]) + "&issname=" + issnamechgd + "&cpid=" + cpid \
                   + "&invid=" + str(row[26]) + "&invname=" + invnamechgd + "&issdate=" + str(issdatechgd) + "&matdate=" + str(matdatechgd) \
                   + "&cpst=Subscription&reddate=" + str(matdatechgd) + "&curr=" + str(row[20]) + "&disrate=" + str(row[16]) + "&cpamt=" + str(row[15]).replace("$",
                                                                                                                 "") \
                   + "&subamt=" + str(row[33]).replace(
                "$", "") \
                   + "&redamt=0&penalty=0&finamt=0&transamt=0&transcpid=0&redtype=&channel=channel1&mode=Create"
            print(link)
            f = requests.get(link)
            print(f.text)


            # Split response into lines
            out = []
            buff = []
            i = 0
            for c in f.text:
                if c == '\n':
                    out.append(''.join(buff))
                    buff = []
                else:
                    buff.append(c)
            else:
                if buff:
                    out.append(''.join(buff))

            # Store each line with line number
            for x in out:
                network.append({"lineno": i, "desc": x})
                i = i + 1

            # update status
            sqlquery = "Update investorsub set assetid = '" + assetid + "' where cpid = '" + cpid + "'"
            print(sqlquery)
            conn.autocommit = True
            cursor = conn.cursor()
            cursor.execute(sqlquery)
            count = cursor.rowcount


    except Exception as e:
        print(f"Error fetching CP data for CPID {cpid}: {e}")
        return []

    finally:
        if cursor:
            try:
                cursor.close()
            except Exception:
                pass

    return network







def assetinfo(channel, cpid):
    # http://localhost:8000/assetinfo?channel=channel1&astid=asset3
    conndbid = connfile.connectdb()

    # For creating assetid
    network = []
    assetno = 0
    agrid = 0
    sqlqueryid = "select  assetid from investorsub where trim(cpid) = '" + str.strip(cpid) + "'"
    print(sqlqueryid)
    conndbid.execute(sqlqueryid)
    rowsid = conndbid.fetchone()
    print(rowsid[0])
    assetno = str(rowsid[0])

    sqlqueryagid = "select  agreementid from agreement where trim(cpid) = '" + str.strip(cpid) + "'"
    print(sqlqueryagid)
    conndbid.execute(sqlqueryagid)
    rowsagid = conndbid.fetchone()
    print(rowsagid)



    # http: // localhost: 8000 / walletutil?astid = asset614 & issid = iss986 & issname = ICICI & cpid = CP878 & invid = inv777 & invname = TESLA & issdate = 01 / 01 / 2022 & matdate = 12 / 12 / 2024 & cpst = Issuance & reddate = 12 / 12 / 2024 & curr = USD & disrate = 6.5 & cpamt = 2000000 & subamt = 2018564 & redamt = 2012458 & penalty = 0 & finamt = 0 & transamt = 0 & transcpid = 0 & redtype = "Full" & channel = channel1 & mode = Create
    link = config.configlink() + "assetinfo?astid=" + assetno + "&channel=" + channel
    if rowsagid is not None:
     agrid = str(rowsagid[0])
     link = link + "&agrid=" + agrid
    else:
        link = link + "&agrid="

    print(link)
    f = requests.get(link)
    print(f.text)
    out = []
    buff = []
    i = 0
    for c in f.text:
        if c == '\n':
            out.append(''.join(buff))
            buff = []
        else:
            buff.append(c)
    else:
        if buff:
            out.append(''.join(buff))

    for x in out:
        network.append({"lineno": i, "desc": x})
        i = i + 1

    return network

def getallasset(channel):
    link = config.configlink() + "getallasset?channel=" + channel
    print("Fetching from:", link)

    try:
        response = requests.get(link)
        data = response.json()  # Already a list of asset dictionaries

        network = []
        for i, asset in enumerate(data):
            network.append({
                "lineno": i,
                "desc": asset  # Keep the full asset dictionary
            })

        return network

    except Exception as e:
        print(f"Error during processing: {e}")
        return []


def signagreement(cpid, action, issuerid, invid, pdfhash, signer, signature):
    conndb = connfile.connectdb()
    conn = connfile.connectdb1()
    agreementid = ""
    network = []


    # check if cpid is present in table and if present what is the status based on the status
    agreementstatus = ""
    conndbchk = connfile.connectdb()
    sqlqueryid = "select  * from agreement where trim(cpid) = '" + str.strip(cpid) + "'"
    print(sqlqueryid)
    conndbchk.execute(sqlqueryid)
    rowscpid = conndbchk.fetchone()


    if rowscpid is None:
        agreementstatus = ""
    else:
        agreementstatus = str(rowscpid[4])
        agreementid = str(rowscpid[0])
        conndbchk.close()
        print('got agreement ' + str(rowscpid[0]))


    # agreementid = get_next_agreement_id(agreementid)
    # print(agreementid)

        # check if cpid is present in table and if present what is the status based on the status


    if (agreementstatus == ""):
        conndbid = connfile.connectdb()
        sqlqueryid = "select  max(agreementid) as agreementid from agreement"
        print(sqlqueryid)
        conndbid.execute(sqlqueryid)
        rowsid = conndbid.fetchone()
        print('got agreement ' + str(rowsid[0]))

        if rowsid is None or rowsid[0] is None:
            agreementid = "AG000"
        else:
            agreementid = str(rowsid[0])
            print('got agreement ' + agreementid)

        agreementid = get_next_agreement_id(agreementid)
        print("Next Agreement ID:", agreementid)

        conndb.execute("SELECT COUNT(*) FROM agreement where trim(cpid) = '" + str.strip(cpid) + "'")
        result = conndb.fetchone()
        print("is there agreement")
        if result[0] == 0:
            # Insert new agreement
            sqlquery = """
                        INSERT INTO agreement (
                            agreementid, cpid, issuerid, investorid, pdfhash) VALUES (
                            %s, %s, %s, %s, %s
                        ) RETURNING agreementid
                    """
            cursor = conn.cursor()
            cursor.execute(sqlquery, (
                agreementid, cpid, issuerid, invid, pdfhash
            ))
            invId = cursor.fetchone()[0]
            conn.commit()
            print("inserted new agreement")
        # # For creating aggreement and greement
        #
        # # // Create: http: // localhost: 8000 / signagreement?action = create & agreementId = AG001 & partyA = Org1 & partyB = Org2 & pdfHash = hash123
        # # // Sign: http: // localhost: 8000 / signagreement?action = sign & agreementId = AG001 & signer = Org1 & signature = BASE64_SIGNATURE
        # # // Get: http: // localhost: 8000 / signagreement?action = get & agreementId = AG001
        # # // History: http: // localhost: 8000 / signagreement?action = history & agreementId = AG001


        link = config.configlink() + "signagreement?action=" + action + "&agreementId=" + agreementid + "&partyA=" + issuerid + "&partyB=" + invid \
               + "&pdfHash=" + pdfhash
        print(link + "  agreement created for client")
        f = requests.get(link)
        print(f.text)
        out = []

        buff = []
        i = 0
        for c in f.text:
            if c == '\n':
                out.append(''.join(buff))
                buff = []
            else:
                buff.append(c)
        else:
            if buff:
                out.append(''.join(buff))

        print("create agreement done")

    # check if the signer is admin or client and if ther is no records also then after create
    # it will automatically sign agreement for one party and if it is signed by one party then it will sign for another party
    # agreementid = "AG001"
    if signer == "Admin":
        link = config.configlink() + "signagreement?action=sign&agreementId=" + agreementid + "&signer=" + issuerid + "&signature=" + signature
        print(link + "  agreement signed for admin")

    else:
        link = config.configlink() + "signagreement?action=sign&agreementId=" + agreementid + "&signer=" + invid +  "&signature=" + signature
        print(link + "  agreement signed for client")

    f = requests.get(link)
    print(f.text)
    data = json.loads(f.text)  # parse JSON string
    out = []

    buff = []
    i = 0
    for c in f.text:
        if c == '\n':
            out.append(''.join(buff))
            buff = []
        else:
            buff.append(c)
    else:
        if buff:
            out.append(''.join(buff))

    if data.get("status", "").upper() == "COMPLETED":
        sqlquery = "Update agreement set status = 'COMPLETED' where trim(cpid) = '" + str.strip(cpid) + "'"
    elif signer == "Admin":
        sqlquery = "Update agreement set status = 'Signed by " + issuerid + "' where trim(cpid) = '" + str.strip(cpid) + "'"
    else:
        sqlquery = "Update agreement set status = 'Signed by " + invid + "' where trim(cpid) = '" + str.strip(cpid) + "'"


    print(sqlquery)
    conn.autocommit = True
    cursor = conn.cursor()
    cursor.execute(sqlquery)
    count = cursor.rowcount

    for x in out:
        network.append({"lineno": i, "desc": x})
        i = i + 1

    return network


def submit_agreement(agreement_id: str, pdf_bytes: bytes, signer: str):
    # Step 1: Compute hash
    pdf_hash = hashlib.sha256(pdf_bytes).hexdigest()

    # Step 2: Send hash to Java API
    res = requests.post(config.configlink() + "storeAgreementHash", json={
        "agreementId": agreement_id,
        "hash": pdf_hash,
        "signer": signer
    })

    return {"status": res.status_code, "pdfHash": pdf_hash}

# async def save_pdf(file, pdfHash: str, cpId: str):
#     save_dir = r"C:\SPEC Finance\Alfacreativeprj\agreementfiles"
#     os.makedirs(save_dir, exist_ok=True)
#
#     # today's date in YYYYMMDD format
#     today_str = datetime.now().strftime("%Y%m%d")
#     # new_filename = f"{cpId}-{today_str}.pdf"
#     # Clean filename (replace / with _)
#     safe_cpId = cpId.replace("/", "_")
#     new_filename = f"{safe_cpId}-{today_str}.pdf"
#     save_path = os.path.join(save_dir, new_filename)
#
#     # read and save uploaded file
#     file_bytes = await file.read()
#     with open(save_path, "wb") as f:
#         f.write(file_bytes)
#
#     # update DB
#     conn = connfile.connectdb1()
#     sqlquery = "UPDATE investorsub SET signhash = %s WHERE TRIM(cpid) = %s"
#     conn.autocommit = True
#     cursor = conn.cursor()
#     cursor.execute(sqlquery, (pdfHash, cpId))
#     count = cursor.rowcount
#
#     return {
#         "status": "success",
#         "filename": new_filename,
#         "path": save_path,
#         "pdf_hash": pdfHash,
#         "updated_rows": count
#     }


def get_next_agreement_id(last_id: str) -> str:
    """
    Given last agreement ID (e.g., AGR001), return the next one (AGR002).
    If last_id is None or empty, start with AGR001.
    """
    if not last_id:
        return "AGR001"

    match = re.match(r"([A-Za-z]+)(\d+)", last_id)
    if not match:
        raise ValueError(f"Invalid agreement ID format: {last_id}")

    prefix, num_str = match.groups()
    next_num = int(num_str) + 1
    return f"{prefix}{next_num:03d}"  # keep 3-digit padding
