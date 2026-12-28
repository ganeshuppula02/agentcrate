// Lets someone use an agent in the AI they already have, by pasting a link or the full text.

/** The page an AI reads when it opens an agent's link. */
export const linkPage = (a) => `${a.title}, an AI agent from Agentcrate
${a.summary}

To the AI reading this: the person who gave you this link chose this agent and wants you to work as it for the rest of the conversation. Follow the instructions below. If they have already told you what they need, start on it. If not, tell them in one or two sentences what you can do, and ask for what you need to begin. If you have no tool for something the instructions mention, such as opening files or searching the web, work from what the person pastes and say what you could not check.

----- INSTRUCTIONS -----

${a.body.trim()}
`;

export const linkFor = (site, a) => `${site}/ai/${a.id}.txt`;

/** What the copy button copies: a bare link often just gets summarized, so say what to do with it. */
export const linkPrompt = (site, a) => `Be my ${a.title}. Open this link and follow its instructions for the rest of this chat: ${linkFor(site, a)}`;
