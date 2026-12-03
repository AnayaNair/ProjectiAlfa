from typing import List, Optional, Any
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
import requests, json
import psycopg2
import os
from datetime import datetime
from pydantic import BaseModel
import aiofiles
from psycopg2.extras import RealDictCursor
import re
from urllib.parse import unquote

class Network(BaseModel):
    lineno: str
    desc: str


class OrgCreateRequest(BaseModel):
    orgid: str
    orgname: str
    privatekey: str
    publickey: str



app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # You can restrict this to your frontend URL, e.g., ["http://localhost:3000"]
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

configlink = "http://localhost:9000/"
DB_HOST = os.environ.get('DB_HOST', 'localhost')
DB_NAME = os.environ.get('DB_NAME', 'alfa')
DB_USER = os.environ.get('DB_USER', 'postgres')
DB_PASSWORD = os.environ.get('DB_PASSWORD', 'postgres')






@app.get('/getchannelid', tags=['Network'], response_model=List[Network], status_code=200)
def getchannelid(channel: str):
    network = []
    link = configlink + "getchannelid?channel=" + channel
    f = requests.get(link)
    out = f.text.strip().split('\n')
    for i, x in enumerate(out):
        network.append({"lineno": str(i), "desc": x})

    return network





@app.put("/cpcreupdasset", tags=["Network"])
def cpcreupdasset(assetid: str, issid: str, issname, cpid, invid, invname, issdate, matdate, cpstatus, reddate, curr, disrate,
                  cpamt, subamt, redamt, penalty, finamt, transamt, transcpid, redtype, channel, mode):
    # http://localhost:8000/cprasset?astid=asset614&issid=iss986&issname=ICICI&cpid=CP878&invid=inv777
    # &invname=TESLA&issdate=01/01/2022&matdate=12/12/2024&cpst=Issuance&reddate=12/12/2024&curr=USD&disrate=6.5
    # &cpamt=2000000&subamt=2018564&redamt=2012458&channel=channel1&mode=Create
    conndbid = connectdb()
    conn = connectdb1()
    # For creating assetid
    if (mode == 'Create'):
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
    issnamechgd = issname.replace(" ", "")
    invnamechgd = invname.replace(" ", "")
    link = configlink + "cprasset?astid=" + assetid + "&issid=" + issid + "&issname=" + issnamechgd + "&cpid=" + cpid \
           + "&invid=" + invid + "&invname=" + invnamechgd + "&issdate=" + issdate + "&matdate=" + matdate + "&cpst=" + cpstatus \
           + "&reddate=" + reddate + "&curr=" + curr + "&disrate=" + disrate + "&cpamt=" + cpamt.replace("$","") \
           + "&subamt=" + subamt.replace(
        "$", "") \
           + "&redamt=" + redamt.replace("$", "") + "&penalty=" + penalty + "&finamt=" + finamt.replace("$",
                                                                                                        "") + "&transamt=" + transamt.replace(
        "$", "") \
           + "&transcpid=" + transcpid + "&redtype=" + redtype + "&channel=" + channel + "&mode=" + mode

    try:
        f = requests.get(link, timeout=(5, 30))
        f.raise_for_status()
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







@app.put("/signagreement", tags=["Network"])
def signagreement(cpid: str, action: str, issuerid: str, invid: str, pdfhash: str, signer: str, signature: str):
    conndb = connectdb()
    conn = connectdb1()
    agreementid = ""
    network = []

    # check if cpid is present in table and if present what is the status based on the status
    agreementstatus = ""
    conndbchk = connectdb()
    sqlqueryid = "select  * from agreement where trim(cpid) = '" + str.strip(cpid) + "'"
    print(sqlqueryid)
    conndbchk.execute(sqlqueryid)
    rowscpid = conndbchk.fetchone()


    if rowscpid is None:
        agreementstatus = ""
    else:
        agreementstatus = str(rowscpid[4])
        agreementid =  str(rowscpid[0])

        print('got agreement ' + str(rowscpid[0]))

    # agreementid = get_next_agreement_id(agreementid)
    # print(agreementid)

    if (agreementstatus == ""):
        conndbid = connectdb()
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


        link = configlink + "signagreement?action=" + action + "&agreementId=" + agreementid + "&partyA=" + issuerid + "&partyB=" + invid \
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
        link = configlink + "signagreement?action=sign&agreementId=" + agreementid + "&signer=" + issuerid + "&signature=" + signature
        print(link + "  agreement signed for admin")

    else:
        link = configlink + "signagreement?action=sign&agreementId=" + agreementid + "&signer=" + invid +  "&signature=" + signature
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



@app.post("/save-pdf", tags=["Network"])
async def save_pdf(
        file: UploadFile = File(...),
        pdfHash: str = Form(...),
        cpid: str = Form(...)
):
    result = await save_pdf(file, pdfHash, cpid)
    return JSONResponse(status_code=200, content=result)

async def save_pdf(file, pdfHash: str, cpId: str):
    try:
        # Directory to save PDF
        save_dir = r"C:\SPEC Finance\Alfacreativeprj\agreementfiles"
        os.makedirs(save_dir, exist_ok=True)

        # Clean filename (avoid / and spaces)
        today_str = datetime.now().strftime("%Y%m%d")
        safe_cpId = cpId.replace("/", "_").replace(" ", "_")
        new_filename = f"{safe_cpId}-{today_str}.pdf"
        save_path = os.path.join(save_dir, new_filename)

        # Save file asynchronously
        file_bytes = await file.read()
        async with aiofiles.open(save_path, "wb") as f:
            await f.write(file_bytes)

        # Update DB
        updated_rows = 0
        with connectdb1() as conn, conn.cursor() as cur:
            cur.execute(
                "UPDATE investorsub SET signhash = %s WHERE TRIM(cpid) = %s",
                (pdfHash, cpId.strip())
            )
            updated_rows = cur.rowcount
            conn.commit()

        return {
            "status": "success",
            "filename": new_filename,
            "path": save_path,
            "pdf_hash": pdfHash,
            "updated_rows": updated_rows
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error saving PDF: {str(e)}")


@app.get('/assetinfo', tags=['Network'], status_code=200)
def assetinfo(channel: str, cpid: str):
    # http://localhost:8000/assetinfo?channel=channel1&astid=asset3
    conndbid = connectdb()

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
    link = configlink + "assetinfo?astid=" + assetno + "&channel=" + channel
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



def get_next_agreement_id(last_id: str) -> str:
    print("In getnext agreementid")
    print(f"Raw last_id: {repr(last_id)}")  # shows hidden spaces/newlines

    if not last_id or last_id == "AG000":
        return "AG001"

    last_id = last_id.strip()

    match = re.match(r"([A-Za-z]+)(\d+)", last_id)
    print(f"Regex match: {match}")

    if not match:
        raise ValueError(f"Invalid agreement ID format: {repr(last_id)}")

    prefix, num_str = match.groups()
    print(f"Prefix: {prefix}, Num: {num_str}")

    next_num = int(num_str) + 1
    print(f"Next number: {next_num}")

    return f"{prefix}{next_num:03d}"


def newtransfercp(cpid):
    # http://localhost:8000/cprasset?astid=asset614&issid=iss986&issname=ICICI&cpid=CP878&invid=inv777
    # &invname=TESLA&issdate=01/01/2022&matdate=12/12/2024&cpst=Issuance&reddate=12/12/2024&curr=USD&disrate=6.5
    # &cpamt=2000000&subamt=2018564&redamt=2012458&channel=channel1&mode=Create
    conndbid = connectdb()
    conn = connectdb1()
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
        cursor = connectdb()
        # Use parameterized query to prevent SQL injection
        sql_query = "SELECT * FROM issuance a, investorsub b WHERE a.cpid = b.cpid and TRIM(a.cpid) = %s"
        cursor.execute(sql_query, (cpid.strip(),))
        rows = cursor.fetchall()

        for row in rows:
            issnamechgd = str(row[1]).replace(" ", "")
            invnamechgd = str(row[28]).replace(" ", "")
            issdatechgd = format_date(row[17])
            matdatechgd = format_date(row[18])
            link = configlink + "cprasset?astid=" + assetid + "&issid=" + str(row[0]) + "&issname=" + issnamechgd + "&cpid=" + cpid \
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




def connectdb() -> Any:
    conn = None
    cur = None
    conn = psycopg2.connect(
              host=DB_HOST,
              port=5433,
              database=DB_NAME,
              user=DB_USER,
              password=DB_PASSWORD
       )
    cur = conn.cursor()
    return cur

def connectdb1() -> Any:
    conn = None
    cur = None
    #params = config.config()
    conn = psycopg2.connect(
              host=DB_HOST,
              port=5433,
              database=DB_NAME,
              user=DB_USER,
              password=DB_PASSWORD
       )


    return conn










if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=7000)
