---
'@philipseo/actions': minor
---

Add `actions/discord-notify` (posts as a Discord bot). The scheduled security scan now keeps findings in a `security-scan` issue, closes it when a run is clean, and can post per-severity counts with the issue link to Discord. New inputs `language` and `discord-channel-id`, optional secret `DISCORD_BOT_TOKEN`, and callers need `actions: read` and `issues: write`.
