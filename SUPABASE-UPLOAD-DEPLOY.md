# Deploy Supabase student uploads

The updated functions save newly screened uploads in the private Supabase
student-documents bucket. Existing Firebase files remain available through the
admin download flow. This change does not migrate old files.

This project’s Storage endpoint requires a JWT authorization header. In Supabase
API Keys, use the legacy service_role key. Keep it out of chat, source control
and browser code. Revoke previously exposed keys once their services are updated.
Legacy key rotation can affect other services, so review dependencies first.

Run `bash scripts/deploy-supabase-uploads.sh` from this project in Terminal.
The script prompts privately for the key, stores it in Firebase Secret Manager
and deploys the two affected functions to chimwemwe-connect-e9ac7. It requires
Firebase CLI authorization for that project and permission to manage secrets
and deploy functions.

Before accepting real uploads, verify that the bucket is private and accepts
the configured file sizes. Submit a small non-sensitive test file through the
website, confirm it appears in the dated Supabase folder, and check its download
from the admissions dashboard. Keep the deployment source in version control
so later deployments retain the change.
