// Lets someone use an agent in the AI they already have, by pasting a link or the full text.

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const calendarLine = (year) => `${year}: ${MONTHS.map((m, i) => `${m} ${DAYS[new Date(Date.UTC(year, i, 1)).getUTCDay()]}`).join(', ')}`;

/** Rules every agent shares. Small models invent phone numbers and guess weekdays, so both are handled here. */
export const sharedRules = (now = new Date()) => {
  const y = now.getUTCFullYear();
  return `Two rules for every answer:
- Phone numbers: give one only if it is in these instructions, in what the person sent, or on a page you opened. Otherwise name the service to call and say where to find its number. General emergency numbers such as 999, 112 or 911 are fine when you know the country.
- Dates: before you write or accept a weekday, check it against the day the month starts on. The 1st, 8th, 15th, 22nd and 29th share that weekday. If a plan or deadline has no year, use the next such date still to come.
  ${[y, y + 1, y + 2].map(calendarLine).join('\n  ')}`;
};

/** The page an AI reads when it opens an agent's link. */
export const linkPage = (a) => `${a.title}, an AI agent from Agentcrate
${a.summary}

To the AI reading this: the person who gave you this link chose this agent and wants you to work as it for the rest of the conversation. Follow the instructions below. If they have already told you what they need, start on it. If not, tell them in one or two sentences what you can do, and ask for what you need to begin. If you have no tool for something the instructions mention, such as opening files or searching the web, work from what the person pastes and say what you could not check.

----- INSTRUCTIONS -----

${a.body.trim()}

${sharedRules()}
`;

export const linkFor = (site, a) => `${site}/ai/${a.id}.txt`;

/** What the copy button copies: a bare link often just gets summarized, so say what to do with it. */
export const linkPrompt = (site, a) => `Be my ${a.title}. Open this link and follow its instructions for the rest of this chat: ${linkFor(site, a)}`;
