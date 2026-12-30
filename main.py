import os
import smtplib
import ssl
import time
from collections import defaultdict
from email.message import EmailMessage
from pathlib import Path

import certifi
from dotenv import load_dotenv
from fastapi import FastAPI, Request
from fastapi.concurrency import run_in_threadpool
from fastapi.exceptions import HTTPException
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from starlette.responses import JSONResponse

from porfolio_data import PORTFOLIO_DATA
from schema.pydentic_schema import ContactPayload

load_dotenv(Path(__file__).resolve().parent / ".env")

app = FastAPI(title="Célio Kelly | Portfolio")
app.mount("/static", StaticFiles(directory="static"), name="static")

templates = Jinja2Templates(directory="templates/pages")
template_mail = Jinja2Templates(directory="templates/email")


# valiables to configure send email messages
EMAIL_USER = os.getenv("EMAIL", "").strip()
EMAIL_PASSWORD = os.getenv("EMAIL_PASSWORD", "").strip()
EMAIL_SERVER = os.getenv("EMAIL_SERVER", "").strip().strip("'\"")
EMAIL_PORT = int(os.getenv("EMAIL_PORT", "587"))
EMAIL_STARTTLS = os.getenv("EMAIL_STARTTLS", "True").lower() == "true"
EMAIL_SSL_TLS = os.getenv("EMAIL_SSL_TLS", "False").lower() == "true"

# adding send message contact rate limite 4 for every 30 minutes
RATE_LIMIT_MAX = 4
RATE_LIMIT_WINDOW = 300
_submission_log: dict[str, list[float]] = defaultdict(list)


# function to check IP that alredy sent message withtin 30 minutes
def check_rate_limit(client_ip: str) -> None:
    now = time.time()
    recent = [t for t in _submission_log[client_ip] if now - t < RATE_LIMIT_WINDOW]

    if len(recent) >= RATE_LIMIT_MAX:
        raise HTTPException(
            status_code=429,
            detail="Too many messages sent. You have exced the limit. Try again late!",
        )

    recent.append(now)
    _submission_log[client_ip] = recent


# configuring sending emails
def deliver_smtp_emails(adm_celio: EmailMessage, sender: EmailMessage) -> None:
    context = ssl.create_default_context(cafile=certifi.where())

    with smtplib.SMTP(EMAIL_SERVER, EMAIL_PORT, timeout=15) as server:
        if EMAIL_STARTTLS:
            server.starttls(context=context)

        server.login(EMAIL_USER, EMAIL_PASSWORD)
        server.send_message(adm_celio)

        try:
            server.send_message(sender)
        except smtplib.SMTPException as exc:
            print("Sender auto-reply error:", repr(exc))


@app.get("/", response_class=HTMLResponse)
async def home(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="index.html",
        context={"data": PORTFOLIO_DATA, "title": "Celio Kelly | Protfolio"},
    )


@app.post("/contact")
async def contact(request: Request, payload: ContactPayload):
    # getting client IP adress to check messge limit
    client_ip = request.client.host if request.client else "unknown"
    check_rate_limit(client_ip)

    if not all([EMAIL_SERVER, EMAIL_USER, EMAIL_PASSWORD, EMAIL_USER]):
        raise HTTPException(status_code=500, detail="Email service is not congigured!")

    # sending email message to Celio
    receiver_html_body = template_mail.get_template("receiver_email.html").render(
        name=payload.name,
        company=payload.company,
        subject=payload.subject,
        email=payload.email,
        phone=payload.phone,
        message=payload.message,
    )

    # sending email message to sender
    sender_html_body = template_mail.get_template("sender_email.html").render(
        name=payload.name,
        company=payload.company,
        subject=payload.subject,
        email=payload.email,
        phone=payload.phone,
        message=payload.message,
    )

    # sending message to celio website adm and owner
    celio_msg = EmailMessage()
    celio_msg["Subject"] = (
        f"[{payload.subject or 'Celio Portfolio Contact'}] from {payload.name}"
    )
    celio_msg["From"] = f"Celio Portfolio <{EMAIL_USER}>"
    celio_msg["To"] = EMAIL_USER
    celio_msg.set_content(
        f"New Message from {payload.email} ({payload.email}):\n\n{payload.message}"
    )
    celio_msg.add_alternative(receiver_html_body, subtype="html")

    # sending message confirmation for the user whos contact celio
    sender_msg = EmailMessage()
    sender_msg["Subject"] = f"Thanks for reaching out, {payload.name}"
    sender_msg["From"] = f"Celio Kelly <{EMAIL_USER}>"
    sender_msg["To"] = payload.email
    sender_msg.set_content(
        f"Hi {payload.name},\n\n Thanks for reaching out! I received your message and will reply soon."
        "---\n"
        "This is an automated confirmation email - please do not reply directly to this message."
    )
    sender_msg.add_alternative(sender_html_body, subtype="html")

    # try to send message to the celio
    try:
        await run_in_threadpool(deliver_smtp_emails, celio_msg, sender_msg)
        return JSONResponse(
            {"status": "ok", "message": "Thanks for time. Message sent successfully."}
        )
    except Exception as exc:
        raise HTTPException(
            status_code=500, detail="Failed to send email to sender!"
        ) from exc
