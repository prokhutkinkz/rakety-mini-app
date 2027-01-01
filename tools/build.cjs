'use strict';
// Ordered source assembly. Preserve all classic-script execution order and exact bytes.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const slots = Object.freeze({
  "startup-recovery": [
    "src/bootstrap/early-recovery.js"
  ],
  "app-theme": [
    "src/bootstrap/theme.js"
  ],
  "orbit-engine": [
    "src/vendor/orbit-engine.js"
  ],
  "intro-setup": [
    "src/bootstrap/intro.js"
  ],
  "runtime": [
    "src/runtime/01-core-report-context.js",
    "src/runtime/02-schedule-and-api.js",
    "src/runtime/03-navigation-rating.js",
    "src/runtime/04-achievements-and-profile.js",
    "src/runtime/05-profile-socials.js",
    "src/runtime/06-bosses.js",
    "src/runtime/07-stats-and-splash.js",
    "src/runtime/08-dashboard-and-sync.js",
    "src/runtime/09-maintenance-and-report-submit.js",
    "src/runtime/10-admin-permissions.js",
    "src/runtime/11-sharing-avatars-rating.js",
    "src/runtime/12-seasons-and-boss-lifecycle.js",
    "src/runtime/13-wheel.js",
    "src/runtime/14-custom-quests.js",
    "src/runtime/15-screen-layout-and-texts.js",
    "src/runtime/16-notifications-and-ui-sync.js",
    "src/runtime/17-rank-calculator.js"
  ],
  "admin-control": [
    "src/features/admin-control.js"
  ],
  "coach-and-operations": [
    "src/features/coach-and-operations.js"
  ],
  "monthly-story": [
    "src/features/monthly-story.js"
  ],
  "capsule": [
    "src/features/time-capsule.js"
  ],
  "capsule-admin": [
    "src/features/capsule-admin.js"
  ],
  "presence-and-attention": [
    "src/features/presence-and-attention.js"
  ],
  "base-style": [
    "src/styles/base.css"
  ],
  "theme-style": [
    "src/styles/theme.css"
  ],
  "winter-style": [
    "src/styles/winter.css"
  ]
});
function assemble() {
  const expected = ['src/index.template.html', ...Object.values(slots).flat()].sort();
  const actual = fs.readdirSync(path.join(root, 'src'), { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile()).map(entry => path.relative(root, path.join(entry.parentPath, entry.name)).split(path.sep).join('/')).sort();
  if (actual.join('\n') !== expected.join('\n')) throw Error('Unexpected or missing frontend source file. Update the source slots.');
  const used = new Set();
  const html = read('src/index.template.html').replace(/@@RAKETY:([a-z-]+)@@/g, (marker, key) => {
    if (!Object.hasOwn(slots, key) || used.has(key)) throw Error('Invalid or duplicate source slot: ' + key);
    used.add(key);
    return slots[key].map(read).join('');
  });
  if (used.size !== Object.keys(slots).length || html.includes('@@RAKETY:')) throw Error('Missing source slot');
  return html;
}
function main(args = process.argv.slice(2)) {
  if (args.some(arg => arg !== '--check')) throw Error('Usage: node tools/build.cjs [--check]');
  const result = Buffer.from(assemble(), 'utf8');
  const target = path.join(root, 'index.html');
  if (args.includes('--check')) {
    if (!result.equals(fs.readFileSync(target))) throw Error('index.html is stale. Edit src/ and run node tools/build.cjs.');
    console.log('PASS source assembly: index.html matches src/ byte-for-byte');
  } else {
    fs.writeFileSync(target, result);
    console.log('Built index.html from ordered source modules');
  }
}
if (require.main === module) main();
module.exports = { assemble };
