# Builds the website (and, on the way, the recipe database) and serves the finished files with nginx.
FROM node:26-trixie-slim AS build
WORKDIR /code
COPY package.json package-lock.json ./
COPY frontend/package.json frontend/
COPY database/package.json database/
RUN PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm ci --no-audit --no-fund
COPY database database
COPY backend/firestore.rules backend/
COPY frontend frontend
# A pretend Firebase project that only exists in the emulators (backend/). Nothing here is secret, and your .env.local
# is never copied in (.dockerignore), so this site can't reach the real one. The demo account switch is for the tests.
ENV BASE_PATH=/ SITE_OUT=dist NEXT_PUBLIC_SITE_URL=http://localhost:8080 NEXT_TELEMETRY_DISABLED=1 \
    NEXT_PUBLIC_FIREBASE_EMULATORS=1 NEXT_PUBLIC_ACCOUNT_DEMO=1 \
    NEXT_PUBLIC_FIREBASE_API_KEY=demo-key NEXT_PUBLIC_FIREBASE_APP_ID=demo-app \
    NEXT_PUBLIC_FIREBASE_PROJECT_ID=demo-sizzle-atlas NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=demo-sizzle-atlas.firebaseapp.com
RUN npm run build && node frontend/scripts/nginx-headers.mjs /code/security-headers.conf

FROM nginxinc/nginx-unprivileged:stable-alpine
COPY frontend/nginx.conf /etc/nginx/templates/default.conf.template
COPY --from=build /code/security-headers.conf /etc/nginx/security-headers.conf
COPY --from=build /code/frontend/dist /usr/share/nginx/html
ENV REQUESTS_PER_SECOND=100
EXPOSE 8080
HEALTHCHECK --interval=5s --timeout=3s CMD ["wget", "-qO-", "http://127.0.0.1:8080/healthz"]
