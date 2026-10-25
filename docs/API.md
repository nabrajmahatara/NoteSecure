# API

`GET /api/health`; `POST /api/notes`; `GET|PUT|DELETE /api/notes/:slug`; `POST /api/notes/:slug/unlock`; and clipboard room endpoints under `/api/clipboard/rooms`. Protected reading requires the unlock endpoint. Updates/deletes require `X-Edit-Token`; room operations require `X-Room-Token`.
