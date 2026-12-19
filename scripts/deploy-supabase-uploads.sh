#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
if [[ ! -t 0 ]]; then
  echo "Run this script in Terminal so the secret can be entered privately." >&2
  exit 1
fi
echo "Create a NEW secret API key in the Chimwemwe Connect Supabase project."
echo "Enter it here. The key will be hidden and stored in Firebase Secret Manager."
IFS= read -r -s -p "Supabase secret key: " supabase_key
printf '\n'
if [[ "$supabase_key" != sb_secret_* ]]; then
  unset supabase_key
  echo "Expected a Supabase secret key beginning with sb_secret_." >&2
  exit 1
fi
if command -v firebase >/dev/null 2>&1; then
  firebase_cmd=(firebase)
else
  firebase_cmd=(npx --yes firebase-tools@16.0.1)
fi
printf '%s' "$supabase_key" | "${firebase_cmd[@]}" functions:secrets:set SUPABASE_SECRET_KEY --data-file=- --project chimwemwe-connect-e9ac7
unset supabase_key
if [[ ! -d functions/node_modules ]]; then
  npm ci --prefix functions
fi
"${firebase_cmd[@]}" deploy --only functions:submitDocumentFile,functions:downloadScreenedDocument --project chimwemwe-connect-e9ac7
echo "Deployment finished. New uploads will use the student-documents bucket."
