def get_compliance_review_email_template(user_full_name: str, project_name: str, document_name: str) -> str:
    """
    Returns the HTML template for the AI Compliance Review Completed email.
    """
    html_content = f"""
<!DOCTYPE html>
<html>
<head>
    <title>AI Compliance Review Completed</title>
    <style>
        body {{
            font-family: Arial, sans-serif;
            background-color: #f4f4f4;
            margin: 0;
            padding: 0;
        }}
        .container {{
            width: 100%;
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
        }}
        .header {{
            background: linear-gradient(to right, #e0f7fa, #e8f5e9);
            padding: 20px;
            text-align: center;
            display: flex;
            align-items: center;
            justify-content: center;
        }}
        .header img {{
            height: 40px;
            margin-right: 10px;
        }}
        .header h1 {{
            color: #333333;
            font-size: 24px;
            margin: 0;
        }}
        .content {{
            padding: 30px;
            color: #555555;
            line-height: 1.6;
        }}
        .content p {{
            margin-bottom: 15px;
        }}
        .button-container {{
            text-align: left;
            margin-top: 20px;
        }}
        .button {{
            display: inline-block;
            padding: 10px 20px;
            background-color: #f0f0f0;
            color: #333333;
            text-decoration: none;
            border-radius: 5px;
            border: 1px solid #cccccc;
        }}
        .footer {{
            padding: 30px;
            color: #777777;
            font-size: 14px;
            text-align: left;
        }}
        .footer .line {{
            border-top: 2px solid #4CAF50; /* Green line */
            width: 50px;
            margin-bottom: 15px;
        }}
        .bottom-bar {{
            background-color: #4CAF50; /* Green bar */
            height: 20px;
            width: 100%;
        }}
    </style>
</head>
<body>
    <table class="container" role="presentation" cellspacing="0" cellpadding="0" border="0" align="center">
        <tr>
            <td>
                <div class="header">
                    <h1>Power of Two</h1>
                </div>
            </td>
        </tr>
        <tr>
            <td>
                <div class="content">
                    <p>Hi {user_full_name},</p>
                    <p>The AI compliance review for your project <strong>{project_name}</strong> has been completed.</p>
                    <p>Document Name: <strong>{document_name}</strong></p>
                    <div class="button-container">
                        <a href="https://po2-dev.ken42.com/login" class="button">View Details</a>
                    </div>
                </div>
            </td>
        </tr>
        <tr>
            <td>
                <div class="footer">
                    <div class="line"></div>
                    <p>Warm regards,</p>
                    <p>Power of Two Team</p>
                </div>
            </td>
        </tr>
        <tr>
            <td>
                <div class="bottom-bar"></div>
            </td>
        </tr>
    </table>
</body>
</html>
    """
    return html_content

def get_document_returned_to_owner_email_template(owner_name: str, reviewer_name: str, document_name: str) -> str:
    """
    Returns the HTML template for the Document Returned to Owner email.
    """
    html_content = f"""
<!DOCTYPE html>
<html>
<head>
    <title>Document Returned for Feedback</title>
    <style>
        body {{
            font-family: Arial, sans-serif;
            background-color: #f4f4f4;
            margin: 0;
            padding: 0;
        }}
        .container {{
            width: 100%;
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
        }}
        .header {{
            background: linear-gradient(to right, #e0f7fa, #e8f5e9);
            padding: 20px;
            text-align: center;
            display: flex;
            align-items: center;
            justify-content: center;
        }}
        .header img {{
            height: 40px;
            margin-right: 10px;
        }}
        .header h1 {{
            color: #333333;
            font-size: 24px;
            margin: 0;
        }}
        .content {{
            padding: 30px;
            color: #555555;
            line-height: 1.6;
        }}
        .content p {{
            margin-bottom: 15px;
        }}
        .button-container {{
            text-align: left;
            margin-top: 20px;
        }}
        .button {{
            display: inline-block;
            padding: 10px 20px;
            background-color: #f0f0f0;
            color: #333333;
            text-decoration: none;
            border-radius: 5px;
            border: 1px solid #cccccc;
        }}
        .footer {{
            padding: 30px;
            color: #777777;
            font-size: 14px;
            text-align: left;
        }}
        .footer .line {{
            border-top: 2px solid #4CAF50; /* Green line */
            width: 50px;
            margin-bottom: 15px;
        }}
        .bottom-bar {{
            background-color: #4CAF50; /* Green bar */
            height: 20px;
            width: 100%;
        }}
    </style>
</head>
<body>
    <table class="container" role="presentation" cellspacing="0" cellpadding="0" border="0" align="center">
        <tr>
            <td>
                <div class="header">
                    <h1>Power of Two</h1>
                </div>
            </td>
        </tr>
        <tr>
            <td>
                <div class="content">
                    <p>Hi {owner_name},</p>
                    <p>The document <strong>{document_name}</strong> has been returned by {reviewer_name} for your feedback.</p>
                    <div class="button-container">
                        <a href="https://po2-dev.ken42.com/login" class="button">View Document</a>
                    </div>
                </div>
            </td>
        </tr>
        <tr>
            <td>
                <div class="footer">
                    <div class="line"></div>
                    <p>Warm regards,</p>
                    <p>Power of Two Team</p>
                </div>
            </td>
        </tr>
        <tr>
            <td>
                <div class="bottom-bar"></div>
            </td>
        </tr>
    </table>
</body>
</html>
    """
    return html_content

def get_document_assigned_for_review_email_template(reviewer_name: str, document_name: str) -> str:
    """
    Returns the HTML template for the Document Assigned for Review email.
    """
    html_content = f"""
<!DOCTYPE html>
<html>
<head>
    <title>Document Assigned for Review</title>
    <style>
        body {{
            font-family: Arial, sans-serif;
            background-color: #f4f4f4;
            margin: 0;
            padding: 0;
        }}
        .container {{
            width: 100%;
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
        }}
        .header {{
            background: linear-gradient(to right, #e0f7fa, #e8f5e9);
            padding: 20px;
            text-align: center;
            display: flex;
            align-items: center;
            justify-content: center;
        }}
        .header img {{
            height: 40px;
            margin-right: 10px;
        }}
        .header h1 {{
            color: #333333;
            font-size: 24px;
            margin: 0;
        }}
        .content {{
            padding: 30px;
            color: #555555;
            line-height: 1.6;
        }}
        .content p {{
            margin-bottom: 15px;
        }}
        .button-container {{
            text-align: left;
            margin-top: 20px;
        }}
        .button {{
            display: inline-block;
            padding: 10px 20px;
            background-color: #f0f0f0;
            color: #333333;
            text-decoration: none;
            border-radius: 5px;
            border: 1px solid #cccccc;
        }}
        .footer {{
            padding: 30px;
            color: #777777;
            font-size: 14px;
            text-align: left;
        }}
        .footer .line {{
            border-top: 2px solid #4CAF50; /* Green line */
            width: 50px;
            margin-bottom: 15px;
        }}
        .bottom-bar {{
            background-color: #4CAF50; /* Green bar */
            height: 20px;
            width: 100%;
        }}
    </style>
</head>
<body>
    <table class="container" role="presentation" cellspacing="0" cellpadding="0" border="0" align="center">
        <tr>
            <td>
                <div class="header">
                    <h1>Power of Two</h1>
                </div>
            </td>
        </tr>
        <tr>
            <td>
                <div class="content">
                    <p>Hi {reviewer_name},</p>
                    <p>A new document, <strong>{document_name}</strong>, has been assigned to you for compliance review.</p>
                    <div class="button-container">
                        <a href="https://po2-dev.ken42.com/login" class="button">View Details</a>
                    </div>
                </div>
            </td>
        </tr>
        <tr>
            <td>
                <div class="footer">
                    <div class="line"></div>
                    <p>Warm regards,</p>
                    <p>Power of Two Team</p>
                </div>
            </td>
        </tr>
        <tr>
            <td>
                <div class="bottom-bar"></div>
            </td>
        </tr>
    </table>
</body>
</html>
    """
    return html_content

def get_document_released_email_template(owner_name: str, document_name: str, reviewer_name: str) -> str:
    """
    Returns the HTML template for the Document Released email.
    """
    html_content = f"""
<!DOCTYPE html>
<html>
<head>
    <title>Document Released</title>
    <style>
        body {{
            font-family: Arial, sans-serif;
            background-color: #f4f4f4;
            margin: 0;
            padding: 0;
        }}
        .container {{
            width: 100%;
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
        }}
        .header {{
            background: linear-gradient(to right, #e0f7fa, #e8f5e9);
            padding: 20px;
            text-align: center;
            display: flex;
            align-items: center;
            justify-content: center;
        }}
        .header img {{
            height: 40px;
            margin-right: 10px;
        }}
        .header h1 {{
            color: #333333;
            font-size: 24px;
            margin: 0;
        }}
        .content {{
            padding: 30px;
            color: #555555;
            line-height: 1.6;
        }}
        .content p {{
            margin-bottom: 15px;
        }}
        .button-container {{
            text-align: left;
            margin-top: 20px;
        }}
        .button {{
            display: inline-block;
            padding: 10px 20px;
            background-color: #f0f0f0;
            color: #333333;
            text-decoration: none;
            border-radius: 5px;
            border: 1px solid #cccccc;
        }}
        .footer {{
            padding: 30px;
            color: #777777;
            font-size: 14px;
            text-align: left;
        }}
        .footer .line {{
            border-top: 2px solid #4CAF50; /* Green line */
            width: 50px;
            margin-bottom: 15px;
        }}
        .bottom-bar {{
            background-color: #4CAF50; /* Green bar */
            height: 20px;
            width: 100%;
        }}
    </style>
</head>
<body>
    <table class="container" role="presentation" cellspacing="0" cellpadding="0" border="0" align="center">
        <tr>
            <td>
                <div class="header">
                    <h1>Power of Two</h1>
                </div>
            </td>
        </tr>
        <tr>
            <td>
                <div class="content">
                    <p>Hi {owner_name},</p>
                    <p>The document <strong>{document_name}</strong> has been released by {reviewer_name}.</p>
                    <div class="button-container">
                        <a href="https://po2-dev.ken42.com/login" class="button">View Details</a>
                    </div>
                </div>
            </td>
        </tr>
        <tr>
            <td>
                <div class="footer">
                    <div class="line"></div>
                    <p>Warm regards,</p>
                    <p>Power of Two Team</p>
                </div>
            </td>
        </tr>
        <tr>
            <td>
                <div class="bottom-bar"></div>
            </td>
        </tr>
    </table>
</body>
</html>
    """
    return html_content

def get_document_taken_for_review_email_template(owner_name: str, reviewer_name: str, document_name: str) -> str:
    """
    Returns the HTML template for the Document Taken for Review email.
    """
    html_content = f"""
<!DOCTYPE html>
<html>
<head>
    <title>Document Taken for Review</title>
    <style>
        body {{
            font-family: Arial, sans-serif;
            background-color: #f4f4f4;
            margin: 0;
            padding: 0;
        }}
        .container {{
            width: 100%;
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
        }}
        .header {{
            background: linear-gradient(to right, #e0f7fa, #e8f5e9);
            padding: 20px;
            text-align: center;
            display: flex;
            align-items: center;
            justify-content: center;
        }}
        .header img {{
            height: 40px;
            margin-right: 10px;
        }}
        .header h1 {{
            color: #333333;
            font-size: 24px;
            margin: 0;
        }}
        .content {{
            padding: 30px;
            color: #555555;
            line-height: 1.6;
        }}
        .content p {{
            margin-bottom: 15px;
        }}
        .button-container {{
            text-align: left;
            margin-top: 20px;
        }}
        .button {{
            display: inline-block;
            padding: 10px 20px;
            background-color: #f0f0f0;
            color: #333333;
            text-decoration: none;
            border-radius: 5px;
            border: 1px solid #cccccc;
        }}
        .footer {{
            padding: 30px;
            color: #777777;
            font-size: 14px;
            text-align: left;
        }}
        .footer .line {{
            border-top: 2px solid #4CAF50; /* Green line */
            width: 50px;
            margin-bottom: 15px;
        }}
        .bottom-bar {{
            background-color: #4CAF50; /* Green bar */
            height: 20px;
            width: 100%;
        }}
    </style>
</head>
<body>
    <table class="container" role="presentation" cellspacing="0" cellpadding="0" border="0" align="center">
        <tr>
            <td>
                <div class="header">
                    <h1>Power of Two</h1>
                </div>
            </td>
        </tr>
        <tr>
            <td>
                <div class="content">
                    <p>Hi {owner_name},</p>
                    <p>The document <strong>{document_name}</strong> has been taken for review by {reviewer_name}.</p>
                    <div class="button-container">
                        <a href="https://po2-dev.ken42.com/login" class="button">View Details</a>
                    </div>
                </div>
            </td>
        </tr>
        <tr>
            <td>
                <div class="footer">
                    <div class="line"></div>
                    <p>Warm regards,</p>
                    <p>Power of Two Team</p>
                </div>
            </td>
        </tr>
        <tr>
            <td>
                <div class="bottom-bar"></div>
            </td>
        </tr>
    </table>
</body>
</html>
    """
    return html_content

def get_document_approved_email_template(owner_name: str, document_name: str, reviewer_name: str) -> str:
    """
    Returns the HTML template for the Document Approved email.
    """
    html_content = f"""
<!DOCTYPE html>
<html>
<head>
    <title>Document Approved</title>
    <style>
        body {{
            font-family: Arial, sans-serif;
            background-color: #f4f4f4;
            margin: 0;
            padding: 0;
        }}
        .container {{
            width: 100%;
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
        }}
        .header {{
            background: linear-gradient(to right, #e0f7fa, #e8f5e9);
            padding: 20px;
            text-align: center;
            display: flex;
            align-items: center;
            justify-content: center;
        }}
        .header img {{
            height: 40px;
            margin-right: 10px;
        }}
        .header h1 {{
            color: #333333;
            font-size: 24px;
            margin: 0;
        }}
        .content {{
            padding: 30px;
            color: #555555;
            line-height: 1.6;
        }}
        .content p {{
            margin-bottom: 15px;
        }}
        .button-container {{
            text-align: left;
            margin-top: 20px;
        }}
        .button {{
            display: inline-block;
            padding: 10px 20px;
            background-color: #f0f0f0;
            color: #333333;
            text-decoration: none;
            border-radius: 5px;
            border: 1px solid #cccccc;
        }}
        .footer {{
            padding: 30px;
            color: #777777;
            font-size: 14px;
            text-align: left;
        }}
        .footer .line {{
            border-top: 2px solid #4CAF50; /* Green line */
            width: 50px;
            margin-bottom: 15px;
        }}
        .bottom-bar {{
            background-color: #4CAF50; /* Green bar */
            height: 20px;
            width: 100%;
        }}
    </style>
</head>
<body>
    <table class="container" role="presentation" cellspacing="0" cellpadding="0" border="0" align="center">
        <tr>
            <td>
                <div class="header">
                    <h1>Power of Two</h1>
                </div>
            </td>
        </tr>
        <tr>
            <td>
                <div class="content">
                    <p>Hi {owner_name},</p>
                    <p>The document <strong>{document_name}</strong> has been approved by {reviewer_name}.</p>
                    <div class="button-container">
                        <a href="https://po2-dev.ken42.com/login" class="button">View Document</a>
                    </div>
                </div>
            </td>
        </tr>
        <tr>
            <td>
                <div class="footer">
                    <div class="line"></div>
                    <p>Warm regards,</p>
                    <p>Power of Two Team</p>
                </div>
            </td>
        </tr>
        <tr>
            <td>
                <div class="bottom-bar"></div>
            </td>
        </tr>
    </table>
</body>
</html>
    """
    return html_content
