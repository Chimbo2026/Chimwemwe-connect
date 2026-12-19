#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
if [[ ! -t 0 ]]; then
  echo "Run this script in Terminal so the secret can be entered privately." >&2
  exit 1
fi
echo "Open Supabase API Keys > Legacy API keys and copy the service_role key."
echo "Enter it here. The key will be hidden and stored in Firebase Secret Manager."
while true; do
  if ! IFS= read -r -s -p "Supabase service_role key: " supabase_key; then
    printf '\n'
    exit 1
  fi
  printf '\n'
  if [[ "$supabase_key" != eyJ* ]]; then
    unset supabase_key
    echo "Expected the legacy service_role key beginning with eyJ. Please try again."
    continue
  fi
  if printf '%s' "$supabase_key" | node scripts/check-supabase-key.cjs; then
    break
  fi
  unset supabase_key
  echo "Nothing was deployed. Copy the service_role key and try again."
done
if command -v firebase >/dev/null 2>&1; then
  firebase_cmd=(firebase)
else
  firebase_cmd=(npx --yes firebase-tools@16.0.1)
fi
printf '%s' "$supabase_key" | "${firebase_cmd[@]}" functions:secrets:set SUPABASE_SECRET_KEY --data-file=- --non-interactive --project chimwemwe-connect-e9ac7
unset supabase_key
if [[ ! -d functions/node_modules ]]; then
  npm ci --prefix functions
fi
"${firebase_cmd[@]}" deploy --only functions:submitDocumentFile,functions:downloadScreenedDocument --project chimwemwe-connect-e9ac7
echo "Deployment finished. New uploads will use the student-documents bucket."
