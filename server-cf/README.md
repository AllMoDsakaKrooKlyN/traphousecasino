# Trap House Casino: fast game server (Cloudflare)

This runs check-ins, friends, invites and the owner's gifts. Accounts, saved progress, payments and gift codes stay
on the original Google server (this server passes them through), so nobody loses anything and every old link keeps working.
If this server is down or full for the day, the game goes back to the Google servers on its own. Both share one player pool.

## Set it up (about 5 minutes, once)
1. Make a free account at dash.cloudflare.com.
2. Workers & Pages -> Create -> Import a repository -> connect GitHub -> pick **traphousecasino**.
3. Root directory: `server-cf`. Leave everything else as it is. Deploy.
4. Copy the address it gives you (https://traphouse-server.<your-name>.workers.dev).
5. In the game (signed in as the owner): Settings -> Game servers -> paste the address -> Add.
   The game claims it with your owner key, so only you can send gifts through it.

The Google server needs the newest Code.gs deployed first (it allows the new address in the server list).
