# power_of_2_dev

## Description

This is a backend service for document processing and compliance. It provides APIs for managing users, projects, documents, and audits. It also includes services for data processing, email sending, and database management.

## Modules

*   **app**: Contains the main application logic.
    *   **config**: Contains configuration files for the application.
    *   **data**: Contains sample data for the application.
    *   **infrastructure**: Contains infrastructure-related code, such as database connections and email services.
    *   **models**: Contains the data models for the application.
    *   **routers**: Contains the API routers for the application.
    *   **schemas**: Contains the data schemas for the application.
    *   **services**: Contains the business logic services for the application.
*   **tests**: Contains the unit tests for the application.

## Getting Started

1.  Clone the repository:

    ```bash
    git clone <repository_url>
    ```
2.  Install the dependencies:

    ```bash
    pip install -r requirements.txt
    ```
3.  Configure the environment variables:

    *   Create a `.env` file in the root directory.
    *   Add the following environment variables:

        ```
        DATABASE_URL=<database_url>
        SENDGRID_API_KEY=<sendgrid_api_key>
        ```
4.  Run the application:

    ```bash
    python app/main.py
    ```

## API Endpoints

The API endpoints are defined in the `app/routers` directory.

*   `/users`: User management endpoints.
*   `/projects`: Project management endpoints.
*   `/documents`: Document management endpoints.
*   `/audits`: Audit management endpoints.

## User Endpoints

*   `GET /users/me`: Get the current user.
    *   **Request Headers**:
        *   `Authorization`: Bearer token.
    *   **Response Codes**:
        *   `200`: Successful operation. Returns the current user.
        *   `401`: Unauthorized. Invalid or expired token.
        *   `404`: User not found.
*   `POST /users/create`: Create a new user.
    *   **Request Body**:
        *   `email`: User email.
        *   `client_id`: Client ID.
        *   `name`: User name.
        *   `phone`: User phone.
        *   `gender`: User gender.
        *   `image`: User image.
        *   `roles`: User roles.
    *   **Response Codes**:
        *   `200`: Successful operation. Returns the new user.
*   `GET /users/stats/{role}`: Get dashboard statistics for a specific role.
    *   **Parameters**:
        *   `role`: User role (owner or reviewer).
    *   **Request Headers**:
        *   `Authorization`: Bearer token.
    *   **Response Codes**:
        *   `200`: Successful operation. Returns the dashboard statistics.
        *   `401`: Unauthorized. Invalid or expired token.
*   `GET /users/reviewers`: Get a list of reviewers.
    *   **Request Headers**:
        *   `Authorization`: Bearer token.
    *   **Response Codes**:
        *   `200`: Successful operation. Returns the list of reviewers.
        *   `401`: Unauthorized. Invalid or expired token.
*   `GET /users/client-id`: Get the client ID for a user.
    *   **Parameters**:
        *   `email`: User email.
    *   **Response Codes**:
        *   `200`: Successful operation. Returns the client ID.
*   `GET /users/{user_id}`: Get a user by ID.
    *   **Parameters**:
        *   `user_id`: User ID.
    *   **Request Headers**:
        *   `Authorization`: Bearer token.
    *   **Response Codes**:
        *   `200`: Successful operation. Returns the user.

## Project Endpoints

*   `POST /projects/`: Create a new project.
    *   **Request Body**:
        *   `is_new_project`: Boolean indicating if it's a new project.
        *   `is_draft`: Boolean indicating if it's a draft.
        *   `project_id`: Project ID (if not a new project).
        *   `project_name`: Project name.
        *   `tags`: Project tags.
        *   `document_name`: Document name.
        *   `document_type`: Document type.
        *   `first_use_date`: First use date.
        *   `as_of_date`: As of date.
        *   `target_audience`: Target audience.
        *   `content_update_freq`: Content update frequency.
        *   `product_mention`: Product mention.
        *   `file`: Upload file.
    *   **Request Headers**:
        *   `Authorization`: Bearer token.
    *   **Response Codes**:
        *   `200`: Successful operation. Returns the new project.
        *   `401`: Unauthorized. Invalid or expired token.
        *   `404`: User not found.
*   `GET /projects/`: Get all projects.
    *   **Request Headers**:
        *   `Authorization`: Bearer token.
    *   **Parameters**:
        *   `assigned_to_me`: Boolean indicating if the project is assigned to the current user.
        *   `unassigned`: Boolean indicating if the project is unassigned.
        *   `sort_by`: Sort option.
        *   `document_type`: Document type.
        *   `created_on`: Created on date.
        *   `target_audience`: Target audience.
        *   `product_mention`: Product mention.
        *   `is_released`: Boolean indicating if the project is released.
    *   **Response Codes**:
        *   `200`: Successful operation. Returns all projects.
        *   `401`: Unauthorized. Invalid or expired token.
*   `GET /projects/names`: Get all project names.
    *   **Request Headers**:
        *   `Authorization`: Bearer token.
    *   **Response Codes**:
        *   `200`: Successful operation. Returns all project names.
        *   `401`: Unauthorized. Invalid or expired token.
*   `DELETE /projects/{project_id}`: Delete a project.
    *   **Parameters**:
        *   `project_id`: Project ID.
    *   **Response Codes**:
        *   `200`: Successful operation. Returns a message indicating success.
*   `GET /projects/{project_id}/documents`: Get all documents for a project.
    *   **Parameters**:
        *   `project_id`: Project ID.
    *   **Request Headers**:
        *   `Authorization`: Bearer token.
    *   **Parameters**:
        *   `sort_by`: Sort option.
        *   `document_status`: Document status.
        *   `document_type`: Document type.
        *   `first_use_date`: First use date.
        *   `as_of_date`: As of date.
        *   `content_update_freq`: Content update frequency.
        *   `assigned_to`: Assigned to.
        *   `target_audience`: Target audience.
        *   `product_mention`: Product mention.
    *   **Response Codes**:
        *   `200`: Successful operation. Returns all documents for the project.
        *   `401`: Unauthorized. Invalid or expired token.
*   `POST /projects/{version_id}/review-items`: Update review items for a version.
    *   **Parameters**:
        *   `version_id`: Version ID.
    *   **Request Body**:
        *   `updates`: List of review item updates.
    *   **Request Headers**:
        *   `Authorization`: Bearer token.
    *   **Response Codes**:
        *   `200`: Successful operation. Returns a message indicating success.
        *   `401`: Unauthorized. Invalid or expired token.
        *   `404`: Review record not found.
*   `POST /projects/compare-documents`: Compare two documents.
    *   **Request Body**:
        *   `version_id_1`: Version ID of the first document.
        *   `version_id_2`: Version ID of the second document.
    *   **Request Headers**:
        *   `Authorization`: Bearer token.
    *   **Response Codes**:
        *   `200`: Successful operation. Returns the comparison result.
        *   `401`: Unauthorized. Invalid or expired token.
        *   `404`: Document version not found.
        *   `500`: An unexpected error occurred.
*   `GET /projects/compare-documents/{comparison_id}`: Get the comparison result for two documents.
    *   **Parameters**:
        *   `comparison_id`: Comparison ID.
    *   **Request Headers**:
        *   `Authorization`: Bearer token.
    *   **Response Codes**:
        *   `200`: Successful operation. Returns the comparison result.
        *   `401`: Unauthorized. Invalid or expired token.
        *   `404`: Document version not found.
        *   `500`: An unexpected error occurred.
*   `POST /projects/tell-me-why`: Get a summary of why a section is not compliant.
    *   **Parameters**:
        *   `version_id`: Version ID.
        *   `section_id`: Section ID.
    *   **Request Headers**:
        *   `Authorization`: Bearer token.
    *   **Response Codes**:
        *   `200`: Successful operation. Returns the summary.
        *   `401`: Unauthorized. Invalid or expired token.
        *   `404`: Document version not found.
        *   `500`: An unexpected error occurred.

## Document Endpoints

*   `GET /documents/versions/{version_id}`: Get a document version by ID.
    *   **Parameters**:
        *   `version_id`: Version ID.
    *   **Response Codes**:
        *   `200`: Successful operation. Returns the document version.
*   `GET /documents/{document_id}/versions`: Get all versions of a document.
    *   **Parameters**:
        *   `document_id`: Document ID.
    *   **Request Headers**:
        *   `Authorization`: Bearer token.
    *   **Response Codes**:
        *   `200`: Successful operation. Returns all versions of the document.
        *   `401`: Unauthorized. Invalid or expired token.
*   `POST /documents/{document_id}/versions`: Add a new version to a document.
    *   **Parameters**:
        *   `document_id`: Document ID.
    *   **Request Body**:
        *   `document_name`: Document name.
        *   `project_id`: Project ID.
        *   `project_name`: Project name.
        *   `is_draft`: Boolean indicating if it's a draft.
        *   `file`: Upload file.
    *   **Request Headers**:
        *   `Authorization`: Bearer token.
    *   **Response Codes**:
        *   `200`: Successful operation. Returns a message indicating success.
        *   `401`: Unauthorized. Invalid or expired token.
*   `DELETE /documents/{document_id}`: Delete a document.
    *   **Parameters**:
        *   `document_id`: Document ID.
    *   **Response Codes**:
        *   `200`: Successful operation. Returns a message indicating success.
*   `POST /documents/documents/reprocess-version`: Reprocess a document version.
    *   **Request Body**:
        *   `version_id`: Version ID.
        *   `document_id`: Document ID.
    *   **Request Headers**:
        *   `Authorization`: Bearer token.
    *   **Response Codes**:
        *   `200`: Successful operation. Returns a message indicating success.
        *   `401`: Unauthorized. Invalid or expired token.
*   `POST /documents/{version_id}/comments`: Add a comment to a document version.
    *   **Parameters**:
        *   `version_id`: Version ID.
    *   **Request Body**:
        *   `comment_data`: Comment data.
    *   **Response Codes**:
        *   `200`: Successful operation. Returns a message indicating success.
*   `POST /documents/comments/{comment_id}`: Add a reply to a comment.
    *   **Parameters**:
        *   `comment_id`: Comment ID.
    *   **Request Body**:
        *   `reply_data`: Reply data.
    *   **Response Codes**:
        *   `200`: Successful operation. Returns a message indicating success.
*   `GET /documents/comments/{comment_id}/resolve`: Resolve a comment.
    *   **Parameters**:
        *   `comment_id`: Comment ID.
    *   **Response Codes**:
        *   `200`: Successful operation. Returns a message indicating success.
*   `GET /documents/{version_id}/comments`: Get all comments for a document version.
    *   **Parameters**:
        *   `version_id`: Version ID.
    *   **Response Codes**:
        *   `200`: Successful operation. Returns all comments for the document version.
*   `GET /documents/{version_id}/status`: Get the status of a document version.
    *   **Parameters**:
        *   `version_id`: Version ID.
    *   **Response Codes**:
        *   `200`: Successful operation. Returns the status of the document version.
        *   `404`: Report not ready.
*   `GET /documents/{version_id}/report/json`: Get the report in JSON format for a document version.
    *   **Parameters**:
        *   `version_id`: Version ID.
    *   **Response Codes**:
        *   `200`: Successful operation. Returns the report in JSON format.
        *   `404`: Report not ready.
*   `POST /documents/assign-for-review`: Assign a document for review.
    *   **Request Body**:
        *   `document_id`: Document ID.
        *   `reviewer_id`: Reviewer ID.
        *   `comment`: Comment.
    *   **Request Headers**:
        *   `Authorization`: Bearer token.
    *   **Response Codes**:
        *   `200`: Successful operation. Returns a message indicating success.
*   `GET /documents/{document_id}/release`: Release a document.
    *   **Parameters**:
        *   `document_id`: Document ID.
    *   **Request Headers**:
        *   `Authorization`: Bearer token.
    *   **Response Codes**:
        *   `200`: Successful operation. Returns a message indicating success.
*   `GET /documents/{document_id}/make-it-mine`: Assign a document to the current user for review.
    *   **Parameters**:
        *   `document_id`: Document ID.
    *   **Request Headers**:
        *   `Authorization`: Bearer token.
    *   **Response Codes**:
        *   `200`: Successful operation. Returns a message indicating success.
*   `GET /documents/{document_id}/send-to-owner`: Send a document back to the owner.
    *   **Parameters**:
        *   `document_id`: Document ID.
        *   `approved`: Boolean indicating if the document is approved.
        *   `comment`: Comment.
    *   **Request Headers**:
        *   `Authorization`: Bearer token.
    *   **Response Codes**:
        *   `200`: Successful operation. Returns a message indicating success.
*   `GET /documents/{version_id}/report/download`: Download the report for a document version.
    *   **Parameters**:
        *   `version_id`: Version ID.
    *   **Request Headers**:
        *   `Authorization`: Bearer token.
    *   **Response Codes**:
        *   `200`: Successful operation. Returns the URL of the report.
        *   `401`: Unauthorized. Invalid or expired token.
        *   `404`: Report not ready.

## Audit Endpoints

*   `GET /audits/{document_id}`: Get all audit logs for a document.
    *   **Parameters**:
        *   `document_id`: Document ID.
    *   **Response Codes**:
        *   `200`: Successful operation. Returns all audit logs for the document.

## Services

The services are defined in the `app/services` directory.

*   `audit_service`: Audit management services.
*   `auth_services`: Authentication services.
*   `compliance`: Compliance services.
*   `db`: Database services.
*   `documents_services`: Document management services.
*   `pipeline`: Pipeline services.
*   `projects_services`: Project management services.
*   `prompts`: Prompt services.
*   `storage`: Storage services.
*   `users_services`: User management services.
*   `utils`: Utility services.

## Models

The models are defined in the `app/models` directory.

*   `audit_log_model`: Audit log data model.
*   `base_model`: Base data model.
*   `client_model`: Client data model.
*   `comaparision_results_model`: Comparison results data model.
*   `comment_model`: Comment data model.
*   `document_model`: Document data model.
*   `findings_model`: Findings data model.
*   `project_model`: Project data model.
*   `review_decisions_model`: Review decisions data model.
*   `schemas`: Schemas data model.
*   `task_status_model`: Task status data model.
*   `user_model`: User data model.
</content>
</replace_in_file>
```
</content>
</replace_in_file>
```
</content>
</replace_in_file>
```
</content>
</replace_in_file>
```

The services are defined in the `app/services` directory.

*   `users_services`: User management services.
*   `projects_services`: Project management services.
*   `documents_services`: Document management services.
*   `audit_service`: Audit management services.

## Models

The models are defined in the `app/models` directory.

*   `user_model`: User data model.
*   `project_model`: Project data model.
*   `document_model`: Document data model.
*   `audit_log_model`: Audit log data model.
