# Database

`Note` has unique slugs, expiry TTL indexing, hashed credentials, revision, and consumption/deletion state. `ClipboardRoom` has a unique code, hashed room token, expiry TTL index, and revision. API checks expiry rather than relying solely on TTL cleanup.
