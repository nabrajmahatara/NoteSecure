# Architecture

The React/Vite client calls an Express REST API. Mongoose persists notes and clipboard rooms in MongoDB. The server uses Helmet, CORS, request limits, rate limiting, validation, and centralized errors. Socket.IO is included for server broadcasts; REST remains the authoritative write path.
