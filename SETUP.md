# Admissions dashboard setup

The dashboard uses Firebase Authentication custom claims. Only accounts with the
`admin: true` claim can read applications and uploaded files or change statuses.
Students use a random application reference to look up the status only. Keep that
reference private.

## Configure Firebase

1. In the Firebase console for `chimwemwe-connect-e9ac7`, enable Email/Password
   and Anonymous authentication. Create the default Cloud Storage bucket.
   Confirm that its name matches `storageBucket` in `connect.js`.
2. Create the administrator account in Authentication. Use a trusted machine
   with project IAM permission to manage Firebase Authentication users. Install
   the dependencies with `npm install --prefix admin-tools`. Authenticate with
   `gcloud auth application-default login` and run
   `node admin-tools/grant-admin.cjs ADMIN_EMAIL` using the account email.
   Never commit credentials or service account keys.
3. Deploy the hosting files and rules from this directory with
   `firebase deploy --project chimwemwe-connect-e9ac7 --only hosting,firestore:rules,storage`.
   Sign out and back in after granting the claim.
4. Open Admin sign in in the footer. New uploads appear under Document uploads.
   Enter the application reference when uploading separately to associate files.

Uploads are paused by default. After deploying Storage rules and enabling
Anonymous Authentication, set `DOCUMENT_UPLOADS_ENABLED` to `true` in
`connect.js` and redeploy Hosting. Enable Email/Password authentication and
grant the administrator claim before using the dashboard.

New uploads use Firebase Storage. Previously uploaded Supabase files remain in
their original bucket and must be reviewed there. Verify that bucket's access
policies separately. Review existing Firebase rules and back up records before
deploying changes to a production project.

Before accepting real documents, configure retention and deletion procedures,
review applicable privacy requirements, and add abuse protection such as App
Check and server-side rate limits. Anonymous uploads can incur storage costs.
The dashboard and upload flow require the above services and rules to be deployed.
