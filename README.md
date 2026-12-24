# Sizzle Atlas

A recipe website with 46 famous dishes from twelve cuisines, in English and Japanese. **Live at [sizzleatlas.com](https://sizzleatlas.com).**

![The home page on a computer](docs/home.webp)

| All recipes | A recipe on a phone | In Japanese |
| --- | --- | --- |
| ![Recipe list with filters](docs/recipes.webp) | ![Butter chicken on a phone](docs/recipe-phone.webp) | ![Home page in Japanese on a phone](docs/home-phone-ja.webp) |

- Every recipe has a servings scaler, an ingredient checklist, kitchen timers and a step-by-step Cook Mode.
- Search by dish, ingredient, country or city, in both languages.
- Favorites, star ratings and a shopping list. With an account they follow you to every device.
- Page transitions, scroll effects and real-time 3D cooking scenes, all calmer for people who prefer less motion.

## Start it

You only need [Docker](https://docs.docker.com/get-docker/). Every package is inside the containers.

- **Windows:** double-click `start.cmd`
- **Mac and Linux:** `./start.sh`

Then open http://localhost:8080. The first start takes a few minutes. Another port: `PORT=9000 ./start.sh`.

Accounts work here too, against a pretend Firebase inside the containers. It never touches the real one, sends no email, and forgets everything when it stops. Dish photos come from Unsplash, so you need the internet to see them.

## How it fits together

```
your computer:   browser ── frontend (nginx, :8080)
                    └────── backend (Firebase emulators, :9099 sign-in, :8085 Firestore)

live site:       browser ── AWS Amplify (the same finished files)
                    └────── Firebase (sign-in and Firestore, protected by firestore.rules)
```

| Folder | What it does |
| --- | --- |
| [`frontend/`](frontend/README.md) | The website: Next.js 16, React 19, TypeScript, Tailwind CSS. It is built into plain files, so there is no server to look after. |
| [`backend/`](backend/README.md) | The Firebase rules and settings, their tests, and the emulators. |
| [`database/`](database/README.md) | The recipes in SQLite with Drizzle: schema, migrations, data and queries. Created during the build, never published. |

## Security

- The same headers as the live site, including a strict Content Security Policy, from one file (`frontend/scripts/security-headers.mjs`).
- Each person can read and change only their own data, and bad data is refused: 48 tests of `firestore.rules`.
- One visitor can ask for 100 files a second, with room for a burst of 500 (`REQUESTS_PER_SECOND` changes it).
- The containers are read-only, don't run as root, have no extra privileges, can't reach the internet, and are open on your computer only.

## Work on it

You need Node.js 22.18 or newer, and Docker.

```sh
npm ci                   # packages
npm run dev              # the website with live reload, on http://localhost:3000
npm run up               # builds and starts the containers from your files
npm run lint
npm run typecheck
npm test                 # unit tests
npm run db:check         # migrations and recipes on an empty database
npm run test:rules       # firestore.rules, in a container
npm run test:containers  # headers, speed limit and locks (the containers must be running)
npm run test:e2e         # browser tests on a computer and a phone size
npm run build:aws        # sizzle-atlas-aws.zip for AWS Amplify
```

Accounts and analytics in `npm run dev` are off unless you copy `frontend/.env.example` to `frontend/.env.local` and fill it in.

How changes travel from `develop` to the live site is in [CONTRIBUTING.md](CONTRIBUTING.md).
