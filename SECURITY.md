# Security

An agent is a set of instructions that an AI follows with your permissions. Read one before you
install it, as you would a script.

## What we do

- Agents are Markdown only. Scripts, extra files and symlinks are rejected.
- `npm run validate` rejects hidden characters, HTML comments, download-and-run commands, encoded
  blobs, credentials, permission bypasses, and instructions to conceal things from the user.
- The CLI has no dependencies or install scripts, makes no network requests and collects nothing.
- The website contacts only the AI service the visitor connects, plus Google Fonts, and loads no third-party scripts.
  AI answers are escaped before display.
- The CLI shows an agent's access before installing, and won't write through symlinks.
- A maintainer must read every agent before it is merged.

## What we can't promise

Pattern checks miss malicious text that is worded carefully. Passing them does not mean an agent is
safe, so we never label agents "verified" or "secure". Agents that read web pages or documents can
also be misled by instructions planted in that content.

Keep your tool's permission prompts on, especially for agents that run commands.

## Report a problem

Use **Report a vulnerability** in this repository's Security tab. Please don't open a public issue
for a malicious agent or an exploitable bug.
