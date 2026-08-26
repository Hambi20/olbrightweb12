# OL-BRIGHT International College — Cloud Run Production Deployment Guide

This guide details how to securely configure and deploy the OL-BRIGHT International College application on Google Cloud Run with Cloudinary document and receipt storage.

---

## A. Required Credentials

For high-resolution payment receipt and Grade 12 student document storage, the following environment configuration is required:

- **`CLOUDINARY_URL`**: Single connection string in the format:
  ```text
  cloudinary://API_KEY:API_SECRET@CLOUD_NAME
  ```
  *(Alternatively, individual variables `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` are also supported).*

> ⚠️ **Security Warning**: Never commit real API keys, secrets, or `CLOUDINARY_URL` strings to Git repositories or `.env.example`.

---

## B. Secret Storage (Google Secret Manager)

In production, store sensitive credentials in **Google Secret Manager** for maximum security and access control:

1. In the Google Cloud Console, navigate to **Security** → **Secret Manager**.
2. Click **Create Secret**.
3. Set the Name to: `CLOUDINARY_URL`
4. Set the Secret Value to your Cloudinary URL (`cloudinary://<API_KEY>:<API_SECRET>@<CLOUD_NAME>`).
5. Grant the Cloud Run service account (`<project-number>-compute@developer.gserviceaccount.com` or custom service account) the **Secret Manager Secret Accessor** role.

---

## C. How Cloud Run Receives the Secret

Cloud Run injects the secret value into the container's environment variables at startup:

### Method 1: Google Cloud Console UI
1. Go to **Cloud Run** → Select `OL-BRIGHT-SERVICE`.
2. Click **Edit & Deploy New Revision**.
3. Under the **Variables & Secrets** tab, click **Reference a Secret**.
4. Select Secret: `CLOUDINARY_URL`, Version: `latest`, and Expose as Environment Variable: `CLOUDINARY_URL`.
5. Click **Deploy**.

### Method 2: Google Cloud CLI (`gcloud`)
```bash
# When using Google Secret Manager:
gcloud run services update OL-BRIGHT-SERVICE \
  --set-secrets="CLOUDINARY_URL=CLOUDINARY_URL:latest"

# Or when setting directly as a Cloud Run environment variable:
gcloud run services update OL-BRIGHT-SERVICE \
  --set-env-vars="CLOUDINARY_URL=cloudinary://YOUR_KEY:YOUR_SECRET@YOUR_CLOUD_NAME"
```

---

## D. How to Create a New Cloud Run Revision

Every time you update environment variables or secrets, Cloud Run automatically generates a new immutable revision and transitions live traffic safely.

To deploy a revision from source or container:
```bash
gcloud run deploy OL-BRIGHT-SERVICE \
  --source . \
  --region europe-west2 \
  --allow-unauthenticated
```

---

## E. Verifying Configuration Without Exposing Secrets

The application provides a zero-leakage diagnostic endpoint:

```bash
curl -s https://<YOUR_APP_URL>/api/cloudinary/status
```

Expected output when configured:
```json
{
  "configured": true,
  "provider": "Cloudinary",
  "uploadCapability": "configured",
  "message": "Cloudinary document storage is active."
}
```

Expected output when unconfigured:
```json
{
  "configured": false,
  "provider": "Cloudinary",
  "uploadCapability": "not_configured",
  "message": "Document storage credentials not configured in environment."
}
```

*Note: The diagnostic check reports `true` or `false` and NEVER displays API keys, secrets, or connection strings.*

---

## F. End-to-End Testing Matrix

| Test Case | Supported Format | Content Validation | Expected Result |
|---|---|---|---|
| **JPEG Receipt** | `.jpg`, `.jpeg` | Magic bytes `FF D8 FF` | Successfully uploads to `olbright_college/receipts/` and registers student |
| **PNG Receipt** | `.png` | Magic bytes `89 50 4E 47` | Successfully uploads to `olbright_college/receipts/` and registers student |
| **WEBP Receipt** | `.webp` | Magic bytes `RIFF`...`WEBP` | Successfully uploads to `olbright_college/receipts/` and registers student |
| **PDF Receipt** | `.pdf` | Magic bytes `%PDF` (`25 50 44 46`) | Successfully uploaded with `resource_type: auto` |
| **Grade 12 Document** | `.pdf`, `.jpg`, `.png` | Magic bytes & ≤ 5MB limit | Saved to `olbright_college/grade12/` and attached to student record |
| **Oversized / Malformed** | Spoofed files / > 5MB | Magic bytes rejection | Fails gracefully with HTTP 400 without creating DB records |
