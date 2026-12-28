// The vocabulary shared by the validator, the CLI and the website.
export const CATEGORIES = {
  engineering: 'Engineering',
  writing: 'Writing & content',
  marketing: 'Marketing & sales',
  research: 'Research',
  data: 'Data & documents',
  operations: 'Business operations',
  design: 'Design & product',
  personal: 'Learning & personal',
  career: 'Jobs & career',
  money: 'Money & shopping',
  home: 'Home & family',
  teaching: 'Teaching & school',
};

// Access levels, in plain language. `risk` orders them for display.
export const ACCESS = {
  read: { label: 'Reads your files', short: 'read files', risk: 1 },
  web: { label: 'Searches the web', short: 'use the web', risk: 2 },
  edit: { label: 'Creates and edits files', short: 'edit files', risk: 3 },
  shell: { label: 'Runs commands on your computer', short: 'run commands', risk: 4 },
};
