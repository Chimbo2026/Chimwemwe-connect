# Automatic Firebase Hosting deployment

Pushes to `main` build and test the site. Hosting deploys after tests pass when the two repository variables below are configured. Until then, the workflow reports a setup notice and leaves production unchanged.

## One-time setup

Configure Google Cloud Workload Identity Federation for GitHub Actions in project `chimwemwe-connect-e9ac7`. Follow the [Google authentication action setup](https://github.com/google-github-actions/auth#setting-up-workload-identity-federation) using a dedicated deployment service account. Grant that account Firebase Hosting Admin in the project, and restrict the provider and service account binding to this repository and the `refs/heads/main` branch. Use repository ID and owner ID conditions where possible.

In GitHub, open **Settings → Secrets and variables → Actions → Variables** and add:

- `GCP_WORKLOAD_IDENTITY_PROVIDER` — the full provider resource name, beginning with `projects/`.
- `GCP_SERVICE_ACCOUNT` — the deployment service account email.

Run **Actions → Test and deploy hosting → Run workflow** on `main` and check the deployment result. The workflow deploys Hosting only. Functions, Firestore and Storage rules require separate deployment.

Do not put service account keys, Firebase tokens or other secrets in the repository. The workflow uses short-lived credentials.
