# Trap House Casino: fast game server (Cloudflare)

This runs check-ins, friends, invites, the owner's gifts and everybody's saved progress. The first time a player shows up here,
their save is pulled straight from Google, and a copy goes back to Google every 10 minutes, so Google is always a full backup.
Google sign-in, payments (they read your payment emails) and gift codes stay on Google (this server passes them through).
Nobody loses anything and every old link keeps working.
If this server is down or full for the day, the game goes back to the Google servers on its own. Both share one player pool.

## Set it up (about 5 minutes, once)
1. Make a free account at dash.cloudflare.com.
2. Workers & Pages -> Create -> Import a repository -> connect GitHub -> pick **traphousecasino**.
3. Root directory: `server-cf`. Leave everything else as it is. Deploy.
4. Copy the address it gives you (https://traphouse-server.<your-name>.workers.dev).
5. In the game (signed in as the owner): Settings -> Game servers -> paste the address -> Add.
   The game claims it with your owner key, so only you can send gifts through it.

The Google server needs the newest Code.gs deployed first (it allows the new address in the server list).

## Updates
This server is connected to this GitHub project in Cloudflare (Settings → Builds, root `/server-cf`). Every change pushed here goes live by itself in a minute or two. No PC needed.
