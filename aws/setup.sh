#!/bin/bash
# Lets this project's GitHub releases go live on AWS Amplify, after somebody presses Approve on GitHub.
# Run it once in AWS CloudShell. Running it again is safe. It costs nothing.
#
# It creates one role in your account. GitHub can use it only from this repository's "live" environment, for an hour at
# most, and only to upload to this one site and see how the upload went. No password or key is created.
# To undo it:  aws iam delete-role-policy --role-name sizzle-atlas-go-live --policy-name upload-the-site
#              aws iam delete-role --role-name sizzle-atlas-go-live
set -euo pipefail

DOMAIN=sizzleatlas.com
REGION=ap-northeast-1
ROLE=sizzle-atlas-go-live
# The numbers are GitHub's ids of the owner and the repository, so nobody can take over the name later.
SUBJECT="repo:demigodyue@137041755/sizzle-atlas@1509426665:environment:live"
HOST=token.actions.githubusercontent.com

account=$(aws sts get-caller-identity --query Account --output text)

app="" branch=""
# The address without www has no prefix: AWS leaves it out, or gives an empty one.
for id in $(aws amplify list-apps --region "$REGION" --query 'apps[].appId' --output text); do
  branch=$(aws amplify get-domain-association --region "$REGION" --app-id "$id" --domain-name "$DOMAIN" \
    --query "domainAssociation.subDomains[?!(subDomainSetting.prefix)].subDomainSetting.branchName | [0]" --output text 2>/dev/null) || continue
  if [ -n "$branch" ] && [ "$branch" != None ]; then app=$id; break; fi
done
[ -n "$app" ] || { echo "No Amplify app in $REGION serves $DOMAIN. Nothing was changed."; exit 1; }

provider="arn:aws:iam::$account:oidc-provider/$HOST"
if aws iam get-open-id-connect-provider --open-id-connect-provider-arn "$provider" >/dev/null 2>&1; then
  aws iam add-client-id-to-open-id-connect-provider --open-id-connect-provider-arn "$provider" --client-id sts.amazonaws.com
else
  aws iam create-open-id-connect-provider --url "https://$HOST" --client-id-list sts.amazonaws.com >/dev/null
fi

trust=$(cat <<JSON
{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Federated":"$provider"},"Action":"sts:AssumeRoleWithWebIdentity",
"Condition":{"StringEquals":{"$HOST:aud":"sts.amazonaws.com","$HOST:sub":"$SUBJECT"}}}]}
JSON
)
site="arn:aws:amplify:$REGION:$account:apps/$app/branches/$branch"
allowed=$(cat <<JSON
{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Action":["amplify:CreateDeployment","amplify:StartDeployment","amplify:GetJob"],
"Resource":["$site","$site/deployments/*","$site/jobs/*"]}]}
JSON
)
if aws iam get-role --role-name "$ROLE" >/dev/null 2>&1; then
  aws iam update-assume-role-policy --role-name "$ROLE" --policy-document "$trust"
else
  aws iam create-role --role-name "$ROLE" --description "GitHub releases of Sizzle Atlas go live, after approval" \
    --assume-role-policy-document "$trust" >/dev/null
fi
aws iam put-role-policy --role-name "$ROLE" --policy-name upload-the-site --policy-document "$allowed"

echo
echo "Done. Send this line to Claude (it holds no password):"
echo "account=$account app=$app branch=$branch"
