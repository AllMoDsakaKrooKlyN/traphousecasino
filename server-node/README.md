# Trap House Casino rooms server

Runs the live rooms (hangouts, the block, laser tag) on free hosts. Everything else is passed to the main Cloudflare server.

- Build command: `cd server-node && npm install`
- Start command: `node server-node/server.js`
- Health check path: `/health`
- Optional env: `MAIN_URL` (defaults to the Cloudflare server)
