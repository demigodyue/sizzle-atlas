// The Firebase emulators: a pretend Firebase on this computer, for local use and tests (backend/ and compose.yaml).
// Used only when a build sets NEXT_PUBLIC_FIREBASE_EMULATORS=1, which only the container does. The published site
// never does, so it doesn't contain these addresses. The ports are also in compose.yaml and backend/firebase.json.
export const AUTH_EMULATOR = "http://127.0.0.1:9099";
export const FIRESTORE_EMULATOR = { host: "127.0.0.1", port: 8085 };
