"use strict";

// The 39 findings masaudit 0.9.1 reports for its demo app: [title, row as a banking app, row as a news app].
const FINDINGS = [
  ["Release build is debuggable", 0, 0],
  ["WebView ignores TLS certificate errors", 0, 0],
  ["pull_request_target workflow checks out the pull request's code", 0, 0],
  ["Cleartext (plain HTTP) traffic is allowed", 0, 0],
  ["User-installed CAs are trusted in release", 0, 0],
  ["Untrusted event text is pasted into a run script", 0, 0],
  ["App Transport Security is turned off", 0, 0],
  ["AES in ECB mode, or with no mode named", 0, 0],
  ["Keychain item is readable before the first unlock", 0, 4],
  ["Biometric prompt is not tied to a key", 0, 4],
  ["HTTP bodies are logged in every build", 1, 1],
  ["Action is pinned to a tag or branch, not a commit SHA", 1, 1],
  ["Workflow token permissions are not restricted", 1, 1],
  ["actions/checkout leaves the job token on disk", 1, 1],
  ["Protected resource used without a usable purpose string", 1, 1],
  ["App Link is not verified", 1, 1],
  ["Backup is on with no exclusion rules", 1, 1],
  ["R8 is off in the release build", 1, 1],
  ["Deprecated EncryptedSharedPreferences (Jetpack Security)", 1, 1],
  ["Deprecated EncryptedSharedPreferences (Jetpack Security)", 1, 1],
  ["targetSdk is below Google Play's requirement", 1, 1],
  ["minSdk is below 24", 1, 1],
  ["Exported component has no permission", 2, 2],
  ["Biometric check only flips a boolean", 2, 4],
  ["Token or password stored in UserDefaults", 2, 4],
  ["App never blocks screenshots or the recents thumbnail", 3, 4],
  ["App has no overlay (tapjacking) protection", 3, 4],
  ["App never hides its screen in the app switcher or recordings", 3, 4],
  ["No certificate pinning", 3, 4],
  ["Play Integrity is not integrated", 3, 4],
  ["No certificate pinning", 3, 4],
  ["App Attest isn't integrated", 3, 4],
  ["App doesn't refuse third-party keyboards", 3, 4],
  ["No debugger detection found", 3, 4],
  ["App never checks that the device has a screen lock", 3, 4],
  ["No emulator detection found", 3, 4],
  ["No hooking or instrumentation detection found", 3, 4],
  ["No root or jailbreak detection found", 3, 4],
  ["App has no way to force an update", 3, 4]
];
const ROWS = ["Fix before release", "Fix soon", "Check by hand", "Hardening to plan", "Not needed"];
const SUMMARY = {
  banking: "As a banking app: 10 findings block the release, and 14 protections go on the plan.",
  news: "As a news app: 8 findings block the release, and 18 aren't needed at all.",
};

const board = document.getElementById("board");
const readout = document.getElementById("readout");
const summary = document.getElementById("summary");
const still = matchMedia("(prefers-reduced-motion: reduce)");
let type = "banking";

const rows = ROWS.map((label, i) => {
  const row = document.createElement("div");
  row.className = `row row-${i}`;
  const count = document.createElement("span");
  count.className = "count";
  const name = document.createElement("span");
  name.className = "label";
  name.textContent = label;
  const tiles = document.createElement("div");
  tiles.className = "tiles";
  row.append(count, name, tiles);
  board.append(row);
  return { count, tiles };
});

const tiles = FINDINGS.map(([title, banking, news]) => {
  const tile = document.createElement("button");
  tile.type = "button";
  tile.className = "tile";
  tile.tabIndex = -1;
  const show = () => describe(tile, title, banking, news);
  tile.addEventListener("pointerenter", show);
  tile.addEventListener("focus", show);
  tile.addEventListener("click", show);
  return { tile, title, row: { banking, news } };
});

function describe(tile, title, banking, news) {
  board.querySelector(".tile.on")?.classList.remove("on");
  tile.classList.add("on");
  const where = banking === news
    ? `${ROWS[banking]} in both`
    : `${ROWS[banking]} for a banking app, ${ROWS[news].toLowerCase()} for a news app`;
  readout.replaceChildren(Object.assign(document.createElement("strong"), { textContent: `${title}.` }), ` ${where}.`);
}

function place() {
  for (const { tile, title, row } of tiles) {
    rows[row[type]].tiles.append(tile);
    tile.dataset.row = row[type];
    tile.setAttribute("aria-label", `${title}: ${ROWS[row[type]]}`);
  }
  rows.forEach(({ count, tiles: box }) => { count.textContent = box.childElementCount; });
}

function setType(next) {
  if (next === type) return;
  const before = tiles.map(({ tile }) => tile.getBoundingClientRect());
  type = next;
  place();
  summary.textContent = SUMMARY[type];
  document.querySelectorAll("[data-type]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.type === type));
  if (still.matches) return;
  let moved = 0;
  tiles.forEach(({ tile, row }, i) => {
    const now = tile.getBoundingClientRect();
    const dx = before[i].left - now.left;
    const dy = before[i].top - now.top;
    if (!dx && !dy) return;
    const crossed = row.banking !== row.news;
    tile.animate(
      [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }],
      { duration: crossed ? 620 : 300, delay: crossed ? 18 * moved++ : 0, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" },
    );
  });
}

// One Tab stop for the whole board; the arrow keys walk through the findings.
board.addEventListener("keydown", (event) => {
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
  const order = [...board.querySelectorAll(".tile")];
  const at = order.indexOf(document.activeElement);
  if (!step || at < 0) return;
  event.preventDefault();
  const next = order[(at + step + order.length) % order.length];
  order[at].tabIndex = -1;
  next.tabIndex = 0;
  next.focus();
  next.click();
});

document.querySelectorAll("[data-type]").forEach((b) => b.addEventListener("click", () => setType(b.dataset.type)));

const copy = document.getElementById("copy");
copy.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText("uvx masaudit .");
    copy.textContent = "Copied";
  } catch {
    copy.textContent = "Select and copy";
  }
  setTimeout(() => { copy.textContent = "Copy"; }, 2000);
});

place();
tiles[0].tile.tabIndex = 0;
document.documentElement.classList.add("js");
