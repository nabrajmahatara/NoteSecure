# NoteSecure

Secure anonymous text sharing with expiring notes, password protection, edit capabilities, and temporary clipboard rooms.

## Run locally

1. Copy `backend/.env.example` to `backend/.env` and configure MongoDB.
2. Copy `frontend/.env.example` to `frontend/.env` if the API is not local.
3. Run `npm install` in the root, `backend`, and `frontend` directories.
4. Run `npm run dev` from the repository root.

Run `npm run build` for the production frontend build and `npm test` for the test suite. MongoDB is required for the API to start.

## Security notes

Passwords use Argon2id; editing tokens are generated once and stored only as hashes. Passwords and edit tokens must not be shared in URLs. Expiry and single-read status are checked on each API operation; a TTL index provides later cleanup. This implementation does not provide end-to-end encryption.
