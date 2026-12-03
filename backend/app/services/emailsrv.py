import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from datetime import datetime
import psycopg2
from app.config import connfile


def send_email(recipient_email: str, new_password: str):
    # specfinanceif@gmail.com   Spec@123
    sender_email = "smy.group@gmail.com"
    sender_password = "azrf mxof qvtj kjve"
    smtp_server = "smtp.gmail.com"
    smtp_port = 587

    subject = "Your New Secured Password"
    body = f"""
    Hello,

    Your new secured password is: {new_password}

    Please log in using this password and change it immediately after login.

    Regards,  
    Alfa Team
    """

    # MIME setup
    msg = MIMEMultipart()
    msg["From"] = sender_email
    msg["To"] = recipient_email
    msg["Subject"] = subject
    msg.attach(MIMEText(body, "plain"))

    try:
        with smtplib.SMTP(smtp_server, smtp_port) as server:
            server.starttls()
            server.login(sender_email, sender_password)
            server.send_message(msg)
        return True
    except Exception as e:
        print("Email send error:", e)
        return False


# createorganization
# createuser
# changepassword(should we get this mail too)
# create issuance(change in cp status like errroneous, archival)
# subscription(change in cp status)
# redemption(change in cp status)
# redemption new cp created doing transfer/ partial (cp status changes here again as it will be subscribed)


# def send_system_email(
#     recipient_email: str,
#     event: str,
#     user_name: str = "",
#     org_name: str = "",
#     cpid: str = "",
#     newcpid: str = "",
#     redemption_type: str = "",
#     cpstatus: str = "",
#     reason: str = ""
# ):
#     sender_email = "ialfa122025@gmail.com"
#     sender_password = "lopv xouk gzzw vcdu"
#     smtp_server = "smtp.gmail.com"
#     smtp_port = 587
#
#     # ---------- SUBJECT HANDLING ----------
#     subject_map = {
#         "create_organization": f"Organization Registered Successfully — {org_name}",
#         "create_user": f"Welcome {user_name}! Your Account is Active",
#         "status_change": f"CP Update | {cpid} → {cpstatus}"
#     }
#     subject = subject_map.get(event, "CP Platform Notification")
#
#     # ---------- EMAIL BODY TEMPLATES ----------
#
#     templates = {
#
#         "create_organization": f"""
#             <h3>🎉 Organization Registration Complete</h3>
#             <p>The organization <b>{org_name}</b> has been successfully registered in the CP Platform.</p>
#             <p>You may now start onboarding users and submit CP issuance requests.</p>
#             <p style="margin-top:10px;">Regards,<br>SPEC Finance Team</p>
#         """,
#
#         "create_user": f"""
#             <h3>👋 Welcome Aboard</h3>
#             <p>Hello <b>{user_name}</b>,</p>
#             <p>Your account under <b>{org_name}</b> has been successfully created and activated.</p>
#             <p>You may now log in and access your dashboard.</p>
#             <p style="margin-top:10px;">Regards,<br>SPEC Finance Team</p>
#         """,
#
#         "status_change": f"""
#             <h3> Commercial Paper Status Update</h3>
#             <p><b>Old CPID:</b> {cpid}</p>
#             <p><b>Updated Status:</b> <span style="color:blue">{cpstatus}</span></p>
#
#             {f"<p><b>Redemption Type:</b> {redemption_type}</p>" if redemption_type else ""}
#             {f"<p><b>New CPID Generated:</b> {newcpid}</p>" if newcpid else ""}
#             {f"<p><b>Remarks:</b> {reason}</p>" if reason else ""}
#
#             <hr style="margin-top:20px;margin-bottom:20px;"/>
#
#             <p>
#                 {
#                     "⚠️ The issuance was found invalid and marked as <b>Erroneous</b>." if cpstatus.lower()=="erroneous" else
#                     "📁 The issuance has been <b>Archived</b>." if cpstatus.lower()=="archived" else
#                     "📥 A request was received and is pending approval." if cpstatus.lower()=="requested" else
#                     "✅ The request has been approved. Please check your dashboard." if cpstatus.lower()=="approved" else
#                     "🔄 A new CP was issued as a result of redemption/transfer." if cpstatus.lower() in ["new", "newcp", "generated", "newcpgenerated"] else
#                     "ℹ️ CP details have been modified."
#                 }
#             </p>
#
#             <p style="margin-top:20px;">Regards,<br>iAlfa Team</p>
#         """
#     }
#
#     # Fallback if no template found
#     body = templates.get(event, "<p>No email template available.</p>")
#
#     # ---------- SEND MAIL ----------
#     msg = MIMEMultipart()
#     msg["From"] = sender_email
#     msg["To"] = recipient_email
#     msg["Subject"] = subject
#     msg.attach(MIMEText(body, "html"))
#
#     try:
#         with smtplib.SMTP(smtp_server, smtp_port) as server:
#             server.starttls()
#             server.login(sender_email, sender_password)
#             server.send_message(msg)
#
#         print(f"📨 Email sent successfully to: {recipient_email}")
#         return True
#
#     except Exception as e:
#         print("❌ Failed to send email:", e)
#         return False


LOG_FILE = "email_log.txt"


def log_email(status, recipient, subject, event, metadata=None, error=None):
    logfile = "email_events.log"
    logstatus = ""
    emailtxt = ""
    from datetime import datetime
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    log_entry = (
        f"\n-----------------------------\n"
        f"📅 Timestamp: {timestamp}\n"
        f"📨 Status: {status}\n"
        f"👤 Recipient: {recipient}\n"
        f"📝 Subject: {subject}\n"
        f"⚡ Event: {event}\n"
        f"📌 Metadata: {metadata}\n"
    )

    if error:
        log_entry += f"❌ Error: {error}\n"
        logstatus = f"❌ Error: {error}\n"
    else:
        log_entry += "✔️ Email Sent Successfully\n"
        logstatus = "✔️ Email Sent Successfully\n"

    log_entry += "-----------------------------\n"
    conn = None
    cursor = None
    try:
        conn = connfile.connectdb1()
        sqlquery = "INSERT INTO emaillogging(emailtimestamp, status, recipient, subject, event, details, logstatus)"
        sqlquery += " VALUES ('" + str(timestamp) + "','" + str(status) + "', '" + recipient + "', '" + subject + "', "
        sqlquery += "'" + event + "', '" + metadata + "', '" + logstatus + "') RETURNING emaillogid"
        print(sqlquery)
        conn.autocommit = True
        cursor = conn.cursor()
        cursor.execute(sqlquery)
        count = cursor.rowcount
        conn.commit
        # usertxt = str(count)
        emailtxt = cursor.fetchone()[0]
    except (Exception, psycopg2.Error) as error:
        print("Error in update operation", error)
    except Exception as ex:
        emailtxt = f"Error: {ex}"
    finally:
        if conn:
            conn.close()
        if cursor:
            cursor.close()
    return emailtxt

    # FIX: Write using UTF-8
    # with open(logfile, "a", encoding="utf-8") as file:
    #     file.write(log_entry)


def send_system_email(
        recipient_email: str,
        event: str,
        user_name: str = "",
        org_name: str = "",
        cpid: str = "",
        newcpid: str = "",
        redemption_type: str = "",
        cpstatus: str = "",
        reason: str = ""
):
    logevent = event
    sender_email = "ialfa122025@gmail.com"
    sender_password = "lopv xouk gzzw vcdu"  # store in .env later
    smtp_server = "smtp.gmail.com"
    smtp_port = 587

    # ---------- SUBJECT ----------
    subject_map = {
        "create_organization": f"Organization Registered — {org_name}",
        "create_user": f"Welcome {user_name}! Access Enabled",
        "status_change": f"CP Update | {cpid} → {cpstatus}"
    }
    subject = subject_map.get(event, "CP Platform Notification")

    # ---------- DISPLAY CLEANER ----------
    def display(label, value):
        if value and value not in ["0", "None", "null", "-", " "]:
            return f"<p><b>{label}:</b> {value}</p>"
        return ""

    # ---------- STATUS MESSAGE ----------
    status_msg = {
        "erroneous": "⚠️ The issuance has been flagged as <b>Erroneous</b>.",
        "archived": "📁 This CP has been archived.",
        "requested": "📥 The request is awaiting approval.",
        "approved": "✅ Your request has been approved.",
    }.get(cpstatus.lower(), "ℹ️ The CP record has been updated.")

    if cpstatus.lower() in ["newcp", "new", "generated", "newcpgenerated"]:
        status_msg = "🔄 A new CP was generated due to transfer or partial redemption."

    # ---------- BODY TEMPLATE ----------
    templates = {
        "create_organization": f"""
             <h3>🎉 Organization Registration Complete</h3>
             <p>The organization <b>{org_name}</b> has been successfully registered in the CP Platform.</p>
             <p>You may now start onboarding users and submit CP issuance requests.</p>
            <p style="margin-top:10px;">Regards,<br>Alfa Team</p>
         """,

        "update_organization": f"""
                 <h3>🎉 Organization Updation Complete</h3>
                 <p>The organization <b>{org_name}</b> has been successfully updated in the CP Platform.</p>
                 <p>You may now start onboarding users and submit CP issuance requests.</p>
                <p style="margin-top:10px;">Regards,<br>Alfa Team</p>
             """,

        "create_user": f"""
            <h3>👋 Welcome Aboard</h3>
            <p>Hello <b>{user_name}</b>,</p>
            <p>Your account under <b>{org_name}</b> has been successfully created and activated.</p>
            <p>You may now log in and access your dashboard.</p>
            <p style="margin-top:10px;">Regards,<br>SPEC Finance Team</p>
            """,

        "create_issuance": f"""
             <h3>🎉 Issuance Creation Complete</h3>
             <p>The issuance <b>{org_name}</b> has been successfully created in the CP Platform.</p>
             <p>Subscription of the issuance can be done.</p>
            <p style="margin-top:10px;">Regards,<br>Alfa Team</p>
         """,

        "update_issuance": f"""
                    <h3>🎉 Issuance Updation Complete</h3>
                    <p>The issuance <b>{org_name}</b> has been successfully updated in the CP Platform.</p>                    
                   <p style="margin-top:10px;">Regards,<br>Alfa Team</p>
                """,

        "create_subscription": f"""
                 <h3>🎉 Subscription Complete</h3>
                 <p>The subscription for  <b>{org_name}</b> has been successfully created in the CP Platform.</p>                
                <p style="margin-top:10px;">Regards,<br>Alfa Team</p>
             """,

        "update_subscription": f"""
                     <h3>🎉 Subscription Updated</h3>
                     <p>The subscription for  <b>{org_name}</b> has been successfully updated in the CP Platform.</p>                
                    <p style="margin-top:10px;">Regards,<br>Alfa Team</p>
                 """,

        "create_subscription": f"""
                    <h3>🎉 Subscription Complete</h3>
                    <p>The subscription for  <b>{org_name}</b> has been successfully created in the CP Platform.</p>                
                   <p style="margin-top:10px;">Regards,<br>Alfa Team</p>
                """,

        "update_subscription": f"""
                        <h3>🎉 Subscription Updated</h3>
                        <p>The subscription for  <b>{org_name}</b> has been successfully updated in the CP Platform.</p>                
                       <p style="margin-top:10px;">Regards,<br>Alfa Team</p>
                    """,

        "status_change": f"""
            <h3>📌 Commercial Paper Status Update</h3>
            {display("Old CPID", cpid)}
            {display("Updated Status", cpstatus)}
            {display("Redemption Type", redemption_type)}
            {display("New CPID Generated", newcpid)}
            {display("Remarks", reason)}

            <hr>
            <p>{status_msg}</p>
            <p style="margin-top:20px;">Regards,<br>Alfa Team</p>
        """
    }

    body = templates.get(event, "<p>No template available.</p>")

    # ---------- SEND EMAIL ----------
    msg = MIMEMultipart()
    msg["From"] = sender_email
    msg["To"] = recipient_email
    msg["Subject"] = subject
    msg.attach(MIMEText(body, "html"))

    # Track metadata for logging
    metadata = {
        "event": event,
        "cpid": cpid,
        "newcpid": newcpid,
        "status": cpstatus,
        "redemption_type": redemption_type,
        "reason": reason
    }

    metadata_str = ", ".join([f"{key}={value}" for key, value in metadata.items()])
    print(metadata_str)
    try:
        with smtplib.SMTP(smtp_server, smtp_port) as server:
            server.starttls()
            server.login(sender_email, sender_password)
            server.send_message(msg)

        # Log success
        print("Log success")

        log_email("SUCCESS", recipient_email, subject, logevent, metadata_str)

        print(f"📨 Email sent successfully to: {recipient_email}")
        return True

    except Exception as e:
        # Log failure
        log_email("FAILED", recipient_email, subject, logevent, metadata_str, str(e))

        print("❌ Email sending failed:", e)
        return False
