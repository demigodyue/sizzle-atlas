# Backend

Sizzle Atlas has no server of its own. The browser talks straight to Firebase: Authentication for sign-in, and Firestore for each person's name, picture, saved recipes and ratings (one document, `users/{uid}`).

| File | What it is |
| --- | --- |
| `firestore.rules` | Who may read and write what. The most important file here: it is all that protects people's data. |
| `tests/rules.test.mjs` | Tests of those rules. Run them with `npm run test:rules` in the top folder. |
| `firebase.json`, `Dockerfile` | The Firebase emulators in a container, for local use and tests. |

The emulators always use the project name `demo-sizzle-atlas`. Firebase treats names starting with `demo-` as pretend projects, so nothing here can reach the real one. `.firebaserc` uses the same name, so a `firebase deploy` typed by accident goes nowhere.

## Changing the rules

1. A new recipe: `npm run rules` in the top folder adds its name to `firestore.rules` and to the website. CI fails if you forget. A new saved field: change the rules by hand, and add tests.
2. After release, publish by hand: Firebase console, Firestore Database, Rules, paste the whole file, **Publish**.

## Settings in the Firebase console

- Authentication, Sign-in method: **Email/Password** and **Google** on.
- Authentication, Settings: **email enumeration protection** on, `sizzleatlas.com` in the authorized domains, and a password policy of at least 8 characters.
- Google Cloud, Credentials: limit the web key to the site's addresses and the APIs it uses.
- Optional: App Check with reCAPTCHA v3, so only the real site can use Firebase (`NEXT_PUBLIC_RECAPTCHA_SITE_KEY`).
