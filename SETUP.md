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
   Admin sign in is also available at `/?admin=1`.

Uploads use the `requestUploadGrant` callable function. Deploy Functions,
Firestore rules, Storage rules and Hosting together. Set the
`UPLOAD_RATE_KEY` Functions secret to a random value before deployment.
The service limits grants to 30 per anonymous account, 200 per IP and 10,000
globally per UTC day. Shared networks can reach the IP limit together.
Each grant expires after 30 minutes and permits only the named files.
The Firebase Storage service agent needs the
`roles/firebaserules.firestoreServiceAgent` role for cross-service rules.
Enable Email/Password authentication and grant the administrator claim before
using the dashboard. An administrator account has not been selected here.

New uploads use Firebase Storage. Previously uploaded Supabase files remain in
their original bucket and must be reviewed there. Verify that bucket's access
policies separately. Review existing Firebase rules and back up records before
deploying changes to a production project.

## Migrating the old Supabase bucket

From the repository root, run `node admin-tools/migrate-supabase.cjs` for an
inventory, then `node admin-tools/migrate-supabase.cjs --execute` to copy.
Enter the Supabase service-role or secret key at the hidden terminal prompt.
Keep this privileged key out of chat, source control and shell history.
The tool also requires the existing authenticated Firebase CLI installation.
It leaves Supabase originals untouched, verifies copied bytes and skips
duplicates on reruns. Supported files appear in the admissions dashboard and
are screened before download. Other formats remain in private quarantine.
Files larger than 100 MB need separate handling. Legacy folders are labeled
with their original folder names until an administrator verifies the student.

To make a one-time private copy of passed Firebase uploads in Supabase, run
`node admin-tools/mirror-firebase-to-supabase.cjs` from the repository root.
Enter the Supabase secret key at the hidden prompt. The tool verifies the
bucket is private, copies to `firebase-mirror/`, verifies file bytes and
preserves both originals. Previously imported Supabase files are skipped.
Quarantined and unscreened files are excluded. New uploads require another
run. This tool uses the local authenticated Firebase CLI installation.

Before accepting real documents, configure retention and deletion procedures,
review applicable privacy requirements, and consider App Check in addition to
the server-side rate limits. Anonymous uploads can incur storage costs.
The dashboard and upload flow require the above services and rules to be deployed.

## Document retention review

Adopt a retention period with the person responsible for admissions and local
privacy requirements. A suggested starting point is a monthly review of
closed applications and orphaned uploads, with a deletion review 90 days
after closure. Keep records longer only when a documented obligation requires
it. This is a proposed operating schedule, not automated deletion.

An authorized administrator should verify the requester's identity for access
or deletion requests, locate the application and associated upload paths,
check retention obligations, and remove approved records and files using the
Firebase console or a trusted administrative process. Review backups and
previous storage providers separately. Keep a minimal record of completed
deletion requests without retaining document contents.

Upload grants and rate counters contain no document contents. Review and
clean up expired grants and old counters periodically. Configure Firestore TTL
or scheduled cleanup if automated housekeeping is needed.

## File screening

The upload client sends each file to the authenticated server function.
The server checks file signatures and content before saving it to Storage.
The dashboard screens existing files before download. Storage
rules allow administrator downloads only after screening passes. Legacy DOC
files are held for review. Screening does not detect all malware, compressed
PDF actions, or malicious image payloads. Configure a managed antivirus
scanner before treating uploaded documents as safe to open. Review held files
in an isolated environment using authorized Firebase console access.

## Admissions updates and email

Application and document submissions appear in the administrator inbox.
Status changes appear in the student's reference-based tracking history.
Email notices are queued for the admissions address and for students whose
application includes an email address. Delivery requires a verified Resend
sender and API key.

Set `privateSettings/notifications` in Firestore with `adminEmail` and
`from` (a verified sender email). Store the Resend API key in Google Secret
Manager as `RESEND_API_KEY` and grant the Functions runtime service account
Secret Manager Secret Accessor on that secret. Never put the key in source
control or in a client-readable document. The scheduled worker retries
delivery every five minutes. Review failed records in the private
`notificationOutbox` collection and monitor function logs.

## Antivirus

The private Cloud Run service scans uploads with ClamAV. The upload function
fails closed when scanning is unavailable. Existing files require a new
scan before administrator download. Legacy Word files remain held for review.
Cloud Run and Cloud Build incur usage charges. The scanner image contains
signatures at build time and updates them with freshclam while running.
Rebuild regularly to keep cold starts current. The deployment helper in
`admin-tools/deploy-scanner.cjs` requires a short-lived Google access token
and appropriate project permissions. Update the scanner URL in
`functions/index.js` if the service URL changes.

## Custom domain

Register a domain you control, add it under Firebase Hosting custom domains,
and follow the DNS verification and routing records shown by Firebase.
Wait for the managed TLS certificate before sharing the new address.
Configure a verified sending domain with Resend separately for email.

### Student email updates, timelines and stories

Students can enable or stop status emails from the student dashboard using their
application reference and submitted email. Only future changes are emailed.
The existing Resend sender and Secret Manager configuration described above
must be working for delivery. The callable also uses the existing
`UPLOAD_RATE_KEY` secret. No email is sent during deployment.

The dashboard timeline displays recorded status changes and the current status.
Earlier changes made before history was recorded may be unavailable.

To publish a student story, obtain written permission for the exact quote and
any photo first. Add an entry to `src/data/testimonials.json` with name, country,
university, program, intake, quote and consentOn (YYYY-MM-DD). An optional photo
must be a local /assets/ path with permission for publication. Rebuild and deploy
Hosting. The stories page shows a coming-soon message until approved entries exist.

## Managing student stories

Open the website footer and select Admin sign in. After signing in with an administrator account, use Student stories in the admissions dashboard. Enter the approved public name, country, university, program, intake and quote. Save draft to keep the story private. To publish, confirm written permission and enter its date, then select Publish story. Edit a published story and select Save as draft / unpublish to remove it from public view. Keep permission records securely outside the public story fields.

Story editors can attach a JPG, PNG or WebP photo up to 10 MB. The editor resizes and re-encodes it before saving. Photo publication requires its own written-permission checkbox and the permission date. Use Preview story to check the card, and Feature this story to place it ahead of other stories. Keep the original permission record securely outside the public story.
