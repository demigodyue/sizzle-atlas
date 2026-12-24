# The Firebase emulators: a pretend Firebase (sign-in and Firestore) for local use and tests. Never the real one.
FROM node:26-trixie-slim
# The Firestore emulator is a Java program.
COPY --from=eclipse-temurin:25-jre /opt/java/openjdk /opt/java
WORKDIR /code
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --no-audit --no-fund && npm cache clean --force
ENV JAVA_HOME=/opt/java PATH=/code/node_modules/.bin:/opt/java/bin:$PATH FIREBASE_EMULATORS_PATH=/opt/emulators
RUN mkdir -p /opt/emulators && firebase setup:emulators:firestore && chmod -R a+rX /opt/emulators
COPY backend/ ./
USER node
# Everything it writes (logs, its own settings) goes to /tmp; the rest of the container can be read-only.
ENV HOME=/tmp XDG_CONFIG_HOME=/tmp XDG_CACHE_HOME=/tmp CI=1
EXPOSE 9099 8085
HEALTHCHECK --interval=5s --timeout=3s --start-period=60s --retries=12 CMD ["node", "-e", "Promise.all([9099,8085].map(p=>fetch('http://127.0.0.1:'+p))).then(()=>process.exit(0),()=>process.exit(1))"]
WORKDIR /tmp
CMD ["firebase", "emulators:start", "--config", "/code/firebase.json", "--only", "auth,firestore", "--project", "demo-sizzle-atlas"]
