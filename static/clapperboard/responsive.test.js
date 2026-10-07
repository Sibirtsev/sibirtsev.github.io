const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");

const html = readFileSync("index.html", "utf8");

assert(
  /main\s*{[^}]*height:\s*100dvh/s.test(html),
  "page must be constrained to one viewport"
);

assert(
  /body\s*{[^}]*overflow:\s*hidden/s.test(html),
  "page must not scroll"
);

assert(
  /font-size:\s*clamp\(38px,\s*min\(22vw,\s*18vh\),\s*260px\)/.test(html),
  "code fields must shrink against viewport height"
);

assert(
  html.includes("@media (min-width: 640px) and (orientation: landscape)"),
  "landscape layout should fit all fields on one screen"
);
