import smtplib
import ssl
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from typing import List, Optional, Dict, Union
from config import environment

class EmailConnection:
    """Class to manage SMTP email connection."""
    _instance = None
    _smtp_connection = None
    _smtp_server = None
    _smtp_port = None
    _smtp_username = None
    _smtp_password = None
    _use_tls = None
    
    def __new__(cls):
        """Singleton pattern to ensure only one email connection exists."""
        if cls._instance is None:
            cls._instance = super(EmailConnection, cls).__new__(cls)
        return cls._instance
    
    def initialize_connection(self):
        """Initialize and authenticate with the SMTP server."""
        if self._smtp_connection:
            print("SMTP connection already initialized.")
            return
        
        # Load SMTP configuration from environment variables
        self._smtp_server = environment.get("SMTP_SERVER")
        self._smtp_port = int(environment.get("SMTP_PORT", 587))
        self._smtp_username = environment.get("SMTP_USERNAME")
        self._smtp_password = environment.get("SMTP_PASSWORD")
        self._use_tls = environment.get("SMTP_USE_TLS", "True").lower() in ("true", "1", "yes")
        
        # Validate SMTP configuration
        if not all([self._smtp_server, self._smtp_username, self._smtp_password]):
            raise ValueError("SMTP configuration is incomplete. Please check your environment variables.")
            
            
        try:
            # Create connection
            self._smtp_connection = smtplib.SMTP(self.smtp_server, self.smtp_port)
            
            # Start TLS if configured
            if self.use_tls:
                context = ssl.create_default_context()
                self._smtp_connection.starttls(context=context)
            
            # Login to SMTP server
            self._smtp_connection.login(self.smtp_username, self.smtp_password)
            print("SMTP server connection established successfully.")
            
        except Exception as e:
            print(f"SMTP connection failed: {e}")
            self._smtp_connection = None
            raise
    
    def get_connection(self):
        """Get the SMTP connection."""
        if self._smtp_connection is None:
            print("SMTP connection not initialized. Initializing now...")
            self.initialize_connection()
        return self._smtp_connection
    
    def close_connection(self):
        """Close the SMTP connection if it exists."""
        if self._smtp_connection:
            try:
                self._smtp_connection.quit()
                self._smtp_connection = None
                print("SMTP connection closed.")
            except Exception as e:
                print(f"Error closing SMTP connection: {e}")


def send_email(
    to_addresses: Union[str, List[str]],
    subject: str,
    body: str,
    cc_addresses: Optional[Union[str, List[str]]] = None,
    bcc_addresses: Optional[Union[str, List[str]]] = None,
    is_html: bool = False
) -> bool:
    """
    Send an email using the configured SMTP server.
    
    Args:
        to_addresses: Email address(es) to send to
        subject: Email subject
        body: Email body content
        from_address: Sender email address (uses SMTP_USERNAME from env if not provided)
        cc_addresses: Carbon copy email address(es)
        bcc_addresses: Blind carbon copy email address(es)
        is_html: Whether the body content is HTML
        attachments: List of attachment dictionaries (not implemented in this version)
        
    Returns:
        bool: True if email was sent successfully, False otherwise
    """
    
    # Convert single email addresses to lists
    if isinstance(to_addresses, str):
        to_addresses = [to_addresses]
    if isinstance(cc_addresses, str):
        cc_addresses = [cc_addresses]
    if isinstance(bcc_addresses, str):
        bcc_addresses = [bcc_addresses]
    
    # Create message
    msg = MIMEMultipart()
    msg['From'] = environment.get("SMTP_USERNAME")
    msg['To'] = ', '.join(to_addresses)
    msg['Subject'] = subject
    
    if cc_addresses:
        msg['Cc'] = ', '.join(cc_addresses)
        
    # Add body
    if is_html:
        msg.attach(MIMEText(body, 'html'))
    else:
        msg.attach(MIMEText(body, 'plain'))
    
    try:
        # Get email connection
        email_conn = EmailConnection()
        smtp_connection = email_conn.get_connection()
        from_address = email_conn._smtp_username
        
        # Combine all recipients
        all_recipients = to_addresses
        if cc_addresses:
            all_recipients.extend(cc_addresses)
        if bcc_addresses:
            all_recipients.extend(bcc_addresses)
        
        # Send email
        smtp_connection.send_message(msg, from_addr=from_address, to_addrs=all_recipients)
        print(f"Email sent successfully to {', '.join(to_addresses)}")
        
        return True
        
    except Exception as e:
        print(f"Error sending email: {e}")
        return False
    finally:
        # No need to close the connection after each email
        pass


def close_email_connection():
    """Helper function to explicitly close the SMTP connection."""
    EmailConnection().close_connection()