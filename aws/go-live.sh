#!/bin/bash
# go-live.sh <zip>: uploads the zip to AWS Amplify, waits until it is live, and checks the real site. Used by live.yml.
# Needs AWS_REGION, AMPLIFY_APP_ID, AMPLIFY_BRANCH, SITE_URL and AWS access.
set -euo pipefail
zip=$1
unzip -tq "$zip"
# Every build has its own number, which is also in its pages, so it tells whether the new version is live.
[[ $(unzip -Z1 "$zip") =~ _next/static/([^/]+)/_buildManifest\.js ]] || { echo "::error::This zip isn't a build of the site"; exit 1; }
mark=${BASH_REMATCH[1]}
page=$(unzip -p "$zip" index.html)
[[ $page == *"$mark"* ]] || { echo "::error::The home page in this zip belongs to another build"; exit 1; }

read -r job url < <(aws amplify create-deployment --app-id "$AMPLIFY_APP_ID" --branch-name "$AMPLIFY_BRANCH" --query '[jobId,zipUploadUrl]' --output text)
[ -n "${url:-}" ] || { echo "::error::Amplify gave no place to upload to"; exit 1; }
echo "::add-mask::$url"
curl -fsS --retry 3 -H "Content-Type: application/zip" --upload-file "$zip" "$url"
aws amplify start-deployment --app-id "$AMPLIFY_APP_ID" --branch-name "$AMPLIFY_BRANCH" --job-id "$job" >/dev/null

status=""
for _ in $(seq 60); do
  status=$(aws amplify get-job --app-id "$AMPLIFY_APP_ID" --branch-name "$AMPLIFY_BRANCH" --job-id "$job" --query job.summary.status --output text)
  case $status in
    SUCCEED) break ;;
    FAILED | CANCELLED) echo "::error::Amplify says: $status. The site still shows the version from before."; exit 1 ;;
  esac
  sleep "${WAIT:-5}"
done
[ "$status" = SUCCEED ] || { echo "::error::Amplify is still working on it. Look in the Amplify console."; exit 1; }

for _ in $(seq 24); do
  live=$(curl -fsS "$SITE_URL/" || true)
  if [[ $live == *"$mark"* ]]; then echo "Live: $SITE_URL"; exit 0; fi
  sleep "${WAIT:-5}"
done
echo "::error::Amplify finished, but $SITE_URL doesn't show this version yet"; exit 1
