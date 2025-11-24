from typing import List, Optional, Union
from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail, Email
from config import environment

def send_sendgrid_email(
    to_addresses: Union[str, List[str]],
    subject: str,
    body: str,
    cc_addresses: Optional[Union[str, List[str]]] = None,
    bcc_addresses: Optional[Union[str, List[str]]] = None,
    is_html: bool = False
) -> bool:
    """
    Send an email using SendGrid.
    
    Args:
        to_addresses: Email address(es) to send to
        subject: Email subject
        body: Email body content
        cc_addresses: Carbon copy email address(es)
        bcc_addresses: Blind carbon copy email address(es)
        is_html: Whether the body content is HTML
        
    Returns:
        bool: True if email was sent successfully, False otherwise
    """
    
    sendgrid_api_key = environment.get("SENDGRID_API_KEY")
    if not sendgrid_api_key:
        print("SendGrid API key not found in environment variables.")
        return False

    # It's good practice to have a verified sender email in SendGrid
    # You might want to add SENDGRID_SENDER_EMAIL to your .env
    sender_email = environment.get("SENDGRID_SENDER_EMAIL", "noreply@example.com")
    from_email_obj = Email(sender_email, "PO2") # Set sender name to "PO2"

    # Convert single email addresses to lists
    if isinstance(to_addresses, str):
        to_addresses = [to_addresses]
    if isinstance(cc_addresses, str):
        cc_addresses = [cc_addresses]
    if isinstance(bcc_addresses, str):
        bcc_addresses = [bcc_addresses]

    message = Mail(
        from_email=from_email_obj,
        to_emails=to_addresses,
        subject=subject,
        html_content=body if is_html else None,
        plain_text_content=body if not is_html else None
    )

    if cc_addresses:
        for cc in cc_addresses:
            message.add_cc(cc)
    if bcc_addresses:
        for bcc in bcc_addresses:
            message.add_bcc(bcc)

    try:
        sendgrid_client = SendGridAPIClient(sendgrid_api_key)
        response = sendgrid_client.send(message)
        print(f"SendGrid Email sent successfully. Status Code: {response.status_code}")
        print(f"Response Body: {response.body}")
        print(f"Response Headers: {response.headers}")
        return True
    except Exception as e:
        print(f"Error sending email with SendGrid: {e}")
        return False
