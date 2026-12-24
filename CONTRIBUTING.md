# How changes reach the live site

```
feature/... ──> develop ──> test ──> release ──> main ──> (upload by hand) ──> sizzleatlas.com
hotfix/... ─────────────────────────────────────> main
```

| Branch | What it is for | What happens on a push |
| --- | --- | --- |
| `develop` | Daily work comes together here. | All checks |
| `test` | A version that people try out. | All checks |
| `release` | The next version, only fixes. | All checks, then Docker images tagged `next` |
| `main` | What is ready to go live. | All checks, then Docker images tagged `latest` and with the version, and a GitHub release with the zip for AWS Amplify |

1. Branch from `develop`, for example `feature/new-recipes`, and open a pull request into `develop`.
2. When `develop` is ready, open a pull request into `test`, then from `test` into `release`, and from `release` into `main`. CI refuses any other order.
3. Raise `version` in the top `package.json` before a release goes to `main`. A version can be released only once.
4. Something urgent: branch `hotfix/...` from `main`, raise the version, open a pull request into `main`, then another one from the same branch into `develop`.

Merge with "Create a merge commit", so the branches keep the same history.

## Going live

1. Open the newest [release](https://github.com/demigodyue/sizzle-atlas/releases) and download `sizzle-atlas-aws.zip`.
2. In AWS Amplify (Tokyo), open the app, choose **Deploy updates**, and drop the zip in.
3. If `backend/firestore.rules` changed: Firebase console, Firestore Database, Rules, paste the whole file, **Publish**.

## What CI checks

- **Branch order:** the order above.
- **Secrets:** no passwords or keys in the files or their history.
- **Frontend:** lint, types, unit tests, the build and its zip, known security problems in packages.
- **Backend and database:** migrations and recipes on an empty database, the recipe list in `firestore.rules`, the rules themselves in the Firestore emulator, known security problems.
- **Containers:** builds and starts them, checks headers, speed limit and locks, then runs the browser tests on a computer and a phone size.

The files are `.github/workflows/ci.yml` and `release.yml`.

## Settings on GitHub

- Settings, Rules: all four branches need a pull request and the five checks above.
- Settings, Secrets and variables, Actions: the `NEXT_PUBLIC_...` values from `.env.example`, used only to build the Amplify zip.
- After the first release: make the two `sizzle-atlas-...` packages public, so everybody can download them.
