# Automatic Firebase Hosting deployment

The workflow template at `deployment/hosting.workflow.yml` builds and tests pushes to `main` and deploys Hosting after tests pass. To enable it, a repository maintainer with workflow permission must copy it to `.github/workflows/hosting.yml`. Until the file and the variables below are configured, automatic deployment is inactive.

## One-time setup

Configure Google Cloud Workload Identity Federation for GitHub Actions in project `chimwemwe-connect-e9ac7`. Follow the [Google authentication action setup](https://github.com/google-github-actions/auth#setting-up-workload-identity-federation) using a dedicated deployment service account. Grant that account Firebase Hosting Admin in the project, and restrict the provider and service account binding to this repository and the `refs/heads/main` branch. Use repository ID and owner ID conditions where possible.

In GitHub, open **Settings → Secrets and variables → Actions → Variables** and add:

- `GCP_WORKLOAD_IDENTITY_PROVIDER` — the full provider resource name, beginning with `projects/`.
- `GCP_SERVICE_ACCOUNT` — the deployment service account email.

Run **Actions → Test and deploy hosting → Run workflow** on `main` and check the deployment result. The workflow deploys Hosting only. Functions, Firestore and Storage rules require separate deployment.

Do not put service account keys, Firebase tokens or other secrets in the repository. The workflow uses short-lived credentials.
