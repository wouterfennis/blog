// pa11y-ci config for the dark theme: the same checks as .pa11yci.cjs with the browser in dark mode.
// Run by npm run check:a11y after the light run.
process.env.PA11Y_SCHEME = 'dark';
module.exports = require('./.pa11yci.cjs');
