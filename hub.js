"use strict";

const zone = "Europe/Helsinki";
const minute = 60_000;
const workshops = [10, 0];
const schedule = [
  ["Thu, Dec 3 · Ground Hack", 3, "", [
    ["07:30", "Doors open and check-in", "Startup Sauna, Puumiehenkuja 5, 02150 Espoo", [15]],
    ["08:00", "Anthropic credit window opens", "", [0]],
    ["08:30", "Ground Hack starts", "The Stage", [10, 0]],
    ["09:00", "Challenge reveal and sponsor briefs", "", [10, 0]],
    ["09:30", "Development starts", "", [0]],
    ["10:30", "CREEM workshop", "", workshops],
    ["11:00", "Lunch", "Food & Co, A Bloc, Otaniementie 12, 2nd floor", [], "13:00"],
    ["11:00", "Cold plunge competition and sauna", "Startup Sauna, 3rd floor", [], "16:00"],
    ["11:30", "Keenable workshop", "", workshops],
    ["12:00", "Runnable end-to-end demo", "Run from a fresh clone. Verify one real sponsor API call and check that the sample input produces the expected result.", [], "", true],
    ["13:00", "AWS workshop", "Design Factory main stage", workshops],
    ["14:00", "Boat (YC F26) workshop", "", workshops],
    ["15:00", "Verda workshop", "", workshops],
    ["16:00", "Feature freeze", "Stop adding features. Run the full demo, check setup instructions and credits, and rehearse the pitch.", [], "", true],
    ["16:30", "Dinner", "", [], "17:30"],
    ["17:30", "Submit and verify", "Submit the two-minute YouTube demo link, public GitHub repository link, and short project description. Confirm the submission went through and the links open.", [], "", true],
    ["18:00", "Submission deadline", "Two-minute YouTube demo, public GitHub link and short description", [60, 30, 10, 5, 0]],
    ["18:15", "First-round pitches", "Judging rooms", [10, 0]],
    ["20:00", "Finalists pitch on stage", "", [5, 0]],
    ["21:00", "Top 40 announced", "", [10, 0]],
    ["22:00", "Coach to the hotel · Top 40", "", [10]],
    ["", "Sponsor awards", "Boat winner announced on stage. Exact award timing pending."],
    ["", "Top 40 overnight stay", "Omena Hotel, Lönnrotinkatu 13, Helsinki"]
  ]],
  ["Fri, Dec 4 · Train Hack", 4, "train", [
    ["07:30", "Breakfast takeaway", "Bär bar cafe, Fredrikinkatu 30", [10]],
    ["08:20", "Train departs for Rovaniemi", "Helsinki Central Station, Kaivokatu 1", [30, 10, 0]],
    ["", "Evening pitches at Kaamos Lodge", "Exact time to be announced"],
    ["", "Full schedule shared with the Top 40"]
  ]],
  ["Fri, Dec 4 · Optional Local Tour", 4, "local", [
    ["09:00", "Sauna and pool · Group 1", "Hitsaajankatu 14, 00810", [], "11:00"],
    ["11:00", "Sauna and pool · Group 2", "Hitsaajankatu 14, 00810", [], "13:00"],
    ["15:00", "Afterhack", "Antler, Merimiehenkatu 36 D, 00150 Helsinki", [10, 0], "21:00"]
  ]],
  ["Sat, Dec 5 · Lapland", 5, "train", [
    ["", "Time with partners and investors"],
    ["", "All-day photo challenge", "Best Lapland photo and story wins. Result revealed at the gala dinner, time pending."],
    ["", "Full schedule shared with the Top 40"]
  ]],
  ["Sun, Dec 6 · Return to Helsinki", 6, "train", [
    ["17:39", "Arrive at Helsinki Central", "", [10, 0]],
    ["", "Flights from Helsinki Airport after 20:00 recommended"]
  ]],
  ["Sun, Dec 6 · Credits", 6, "", [
    ["23:59", "Anthropic credit window closes", "", [60, 10, 0]]
  ]]
];

function eventTime(day, hour) {
  return Date.parse("2026-12-" + String(day).padStart(2, "0") + "T" + hour + ":00+02:00");
}

const wallClock = new Intl.DateTimeFormat("sv-SE", {
  timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", hourCycle: "h23"
});

function helsinkiTime(value) {
  const localAsUtc = Date.parse(value + "Z");
  const candidates = [2, 3].map(offset => localAsUtc - offset * 60 * minute);
  return candidates.find(time => Number.isFinite(time) && wallClock.format(time).replace(" ", "T") === value);
}

function showTime(time) {
  return wallClock.format(time);
}

const get = id => document.getElementById(id);
function element(tag, value, className) {
  const node = document.createElement(tag);
  if (value) node.textContent = value;
  if (className) node.className = className;
  return node;
}

const storageKey = "arctic-express-hub-v1";
let saved = {};
let storageAvailable = true;
try {
  saved = JSON.parse(localStorage.getItem(storageKey)) || {};
} catch {
  storageAvailable = false;
}
const state = {
  focus: ["all", "train", "local"].includes(saved.focus) ? saved.focus : "all",
  personal: Array.isArray(saved.personal) ? saved.personal : [],
  checklist: saved.checklist || {},
  desktopAlerts: saved.desktopAlerts !== false,
  sent: new Set(saved.sent || [])
};

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ ...state, sent: [...state.sent] }));
    storageAvailable = true;
  } catch {
    storageAvailable = false;
  }
  updateStatus();
}

function visible(group) {
  return !group || state.focus === "all" || group === state.focus;
}

const agendaRows = new Map();
let highlightedRow;

function renderSchedule() {
  agendaRows.clear();
  highlightedRow = undefined;
  const target = get("schedule");
  target.replaceChildren();
  for (const [heading, day, group, events] of schedule) {
    if (!visible(group)) continue;
    const block = element("section", "", "group");
    const list = element("ul", "", "event-list");
    block.append(element("h3", heading), list);
    for (const event of events) {
      const [hour, title, detail, , end, milestone] = event;
      const row = element("li", "", "event");
      agendaRows.set(event, row);
      if (milestone) row.classList.add("milestone");
      if (title === "Submission deadline") row.classList.add("critical");
      const time = hour ? element("time", end ? hour + "–" + end : hour) : element("span", "—");
      if (hour) time.dateTime = new Date(eventTime(day, hour)).toISOString();
      const content = element("div");
      content.append(element("strong", milestone ? "Team milestone · " + title : title));
      if (detail) content.append(element("p", detail));
      row.append(time, content);
      list.append(row);
    }
    target.append(block);
  }
}

function renderPersonal() {
  const target = get("personal");
  target.replaceChildren();
  for (const item of [...state.personal].sort((a, b) => a.time - b.time)) {
    const row = element("li", "", "personal-row");
    const details = element("div");
    details.append(element("strong", item.title), element("div", showTime(item.time) + " · " + (item.lead ? item.lead + " min before" : "at event time"), "muted"));
    const remove = element("button", "Remove");
    remove.type = "button";
    remove.setAttribute("aria-label", "Remove reminder for " + item.title);
    remove.addEventListener("click", () => {
      state.personal = state.personal.filter(entry => entry.id !== item.id);
      save();
      renderPersonal();
      get("form-status").textContent = "Reminder removed.";
      get("reminder").elements.title.focus();
    });
    row.append(details, remove);
    target.append(row);
  }
}

let notificationHint = "";
let alertThemeTimer;
const desktopNotifications = new Set();

function desktopAlertsEnabled() {
  return state.desktopAlerts && window.Notification?.permission === "granted";
}

function closeDesktopNotifications() {
  for (const notification of desktopNotifications) notification.close();
  desktopNotifications.clear();
}

function updateStatus() {
  const enabled = desktopAlertsEnabled();
  get("enable").textContent = enabled ? "Disable desktop alerts" : "Enable desktop alerts";
  const availability = enabled ? "Desktop and in-page alerts are on." : "In-page alerts are on.";
  get("status").textContent = availability + " Keep this tab open and your computer awake." +
    (notificationHint ? " " + notificationHint : "") +
    (storageAvailable ? "" : " Browser storage is unavailable. Changes may be lost on refresh.");
}

function notify(title, detail) {
  document.documentElement.classList.add("alert-active");
  clearTimeout(alertThemeTimer);
  alertThemeTimer = setTimeout(() => {
    document.documentElement.classList.remove("alert-active");
  }, minute);
  const row = element("div", title + " · " + detail);
  const target = get("alerts");
  target.prepend(row);
  const dismiss = get("dismiss-alerts");
  if (dismiss) dismiss.hidden = false;
  if (target.children.length > 5) target.lastElementChild.remove();
  if (desktopAlertsEnabled()) {
    try {
      const notification = new Notification(title, { body: detail, tag: title, renotify: true });
      desktopNotifications.add(notification);
      notification.addEventListener("close", () => desktopNotifications.delete(notification), { once: true });
    } catch {
      notificationHint = "Desktop delivery failed. In-page alerts are still available.";
      updateStatus();
    }
  }
}

// Retain alert history for unchanged times when upgrading older browser state.
const previousAlertStarts = {
  "Top 40 announced": "20:45",
  "Coach to the hotel · Top 40": "22:30"
};

function alertCandidates() {
  const candidates = [];
  for (const [, day, group, events] of schedule) {
    if (!visible(group)) continue;
    for (const [hour, title, , leads = []] of events) {
      for (const lead of leads) {
        const time = eventTime(day, hour);
        const previousTitle = title === "First-round pitches" ? "Pitches and judging" : title;
        const legacyId = [day, previousTitle, lead].join("|");
        const previousStart = previousAlertStarts[title];
        candidates.push({
          id: [time, title, lead].join("|"),
          legacyId: !previousStart || previousStart === hour ? legacyId : undefined,
          title, time, lead
        });
      }
    }
  }
  return candidates.concat(state.personal);
}

const deadline = eventTime(3, "18:00");
const nextEventDate = new Intl.DateTimeFormat("en-GB", {
  timeZone: zone, weekday: "short", day: "numeric", month: "short"
});

function formatNextCountdown(milliseconds) {
  const seconds = Math.ceil(milliseconds / 1000);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  const remainder = seconds % 60;
  if (hours >= 24) return Math.floor(hours / 24) + "d " + (hours % 24) + "h " + minutes + "m";
  if (hours) return hours + "h " + minutes + "m " + remainder + "s";
  return minutes + "m " + String(remainder).padStart(2, "0") + "s";
}

function renderActivity(now) {
  let current;
  let next;
  for (const [heading, day, group, events] of schedule) {
    if (!visible(group) || heading.endsWith(" · Credits")) continue;
    for (const event of events) {
      const [start, title, , , end, milestone] = event;
      if (!start || milestone || title === "Submission deadline" ||
          title === "Anthropic credit window opens") continue;
      const time = eventTime(day, start);
      if (time <= now && now < eventTime(day + 1, "00:00") &&
          (!current || time > current.time)) current = { event, title, time, end: end && eventTime(day, end) };
      if (time > now && (!next || time < next.time)) next = { title, time, start };
    }
  }

  const active = current && (!current.end || now < current.end) ? current : undefined;
  const row = active && agendaRows.get(active.event);
  if (row !== highlightedRow) {
    highlightedRow?.removeAttribute("aria-current");
    row?.setAttribute("aria-current", "true");
    highlightedRow = row;
  }

  const title = active?.title ?? (next ? "Between activities" : "No scheduled activity");
  const nextText = next ? next.title + " · " + nextEventDate.format(next.time) +
    " at " + next.start + " Helsinki time" : "No more scheduled activities";
  const heading = get("title");
  const nextEvent = get("next-event-time");
  if (heading.textContent !== title) heading.textContent = title;
  if (nextEvent.textContent !== nextText) nextEvent.textContent = nextText;
  get("next-event-countdown").textContent = next ? "Starts in " + formatNextCountdown(next.time - now) : "";
}

const helsinkiClock = new Intl.DateTimeFormat("en-US", {
  hour: "numeric", minute: "2-digit", hour12: true, timeZone: zone
});

let serverClockOffset;
function hubNow() {
  return serverClockOffset === undefined ? Date.now() : serverClockOffset + performance.now();
}

async function syncClock() {
  if (location.protocol !== "https:" && location.protocol !== "http:") return;
  const url = new URL(location.href);
  url.searchParams.set("helsinki-clock", Math.random().toString(36).slice(2));
  try {
    const start = performance.now();
    const response = await fetch(url, {
      method: "HEAD", cache: "no-store", signal: AbortSignal.timeout(4_000)
    });
    const received = performance.now();
    const serverTime = Date.parse(response.headers.get("Date"));
    const age = Number(response.headers.get("Age") || 0);
    if (response.ok && Number.isFinite(serverTime) && age === 0) {
      // HTTP dates have one-second precision. Anchor to the request midpoint.
      serverClockOffset = serverTime + 500 - (start + received) / 2;
    }
  } catch {
    // Keep the last synchronized clock, or the device clock on the first failure.
  }
}

let lastPoll;
function tick(now = hubNow()) {
  renderActivity(now);
  get("clock").textContent = helsinkiClock.format(now) + " Helsinki";
  const remaining = Math.ceil((deadline - now) / minute);
  get("countdown").textContent = now > deadline ? "Submission deadline passed" :
    remaining === 0 ? "Submission due now" :
    Math.floor(remaining / 1440) + "d " + (Math.floor(remaining / 60) % 24) + "h " + (remaining % 60) + "m remaining";

  const due = new Map();
  const earliest = Math.max(lastPoll ?? now - 5 * minute, now - 60 * minute);
  for (const item of alertCandidates()) {
    const alertTime = item.time - item.lead * minute;
    if (alertTime < earliest || alertTime > now || state.sent.has(item.id) ||
        (item.legacyId && state.sent.has(item.legacyId))) continue;
    state.sent.add(item.id);
    const key = item.title + "|" + item.time;
    const current = due.get(key);
    if (!current || item.lead < current.lead) due.set(key, item);
  }
  lastPoll = now;
  if (due.size) save();
  for (const item of due.values()) {
    const minutesLeft = Math.ceil((item.time - now) / minute);
    const detail = minutesLeft > 0 ? "In " + minutesLeft + " min" : minutesLeft < 0 ? "Started " + (-minutesLeft) + " min ago" : "Due now";
    notify(item.title, detail + " · " + showTime(item.time) + " Helsinki");
  }
}

get("dismiss-alerts")?.addEventListener("click", event => {
  clearTimeout(alertThemeTimer);
  document.documentElement.classList.remove("alert-active");
  get("alerts").replaceChildren();
  closeDesktopNotifications();
  event.currentTarget.hidden = true;
  get("test").focus();
});

get("enable").addEventListener("click", async event => {
  notificationHint = "";
  if (desktopAlertsEnabled()) {
    state.desktopAlerts = false;
    closeDesktopNotifications();
    save();
    return;
  }
  const button = event.currentTarget;
  button.disabled = true;
  try {
    if (!window.isSecureContext || !window.Notification) {
      notificationHint = "Open the hub using the local launcher in a browser that supports notifications.";
    } else {
      const permission = window.Notification.permission === "granted"
        ? "granted" : await window.Notification.requestPermission();
      if (permission === "granted") {
        state.desktopAlerts = true;
        save();
      } else {
        notificationHint = "Allow notifications in this site’s browser settings to receive desktop alerts.";
      }
    }
  } catch {
    notificationHint = "Your browser could not enable desktop notifications.";
  } finally {
    button.disabled = false;
    updateStatus();
  }
});
get("test").addEventListener("click", () => notify("Arctic Express test alert", "Reminders are working in this tab."));
get("focus").value = state.focus;
get("focus").addEventListener("change", event => {
  state.focus = event.target.value;
  save();
  renderSchedule();
  renderActivity(hubNow());
});
get("reminder").addEventListener("submit", event => {
  event.preventDefault();
  const form = event.currentTarget;
  const values = new FormData(form);
  const title = values.get("title").trim();
  const time = helsinkiTime(values.get("time"));
  const lead = Number(values.get("lead"));
  const now = hubNow();
  if (!title || !time || time <= now) {
    get("form-status").textContent = "Enter a title and a valid future Helsinki time.";
    return;
  }
  const item = { id: crypto.randomUUID(), title, time, lead };
  state.personal.push(item);
  if (time - lead * minute < now) {
    state.sent.add(item.id);
    notify(title, "Reminder time has passed · " + showTime(time) + " Helsinki");
  }
  save();
  renderPersonal();
  form.reset();
  get("form-status").textContent = "Reminder saved for " + showTime(time) + " Helsinki.";
});
for (const checkbox of document.querySelectorAll("[data-check]")) {
  const key = checkbox.dataset.check;
  checkbox.checked = Boolean(state.checklist[key]);
  checkbox.addEventListener("change", () => {
    state.checklist[key] = checkbox.checked;
    save();
  });
}

renderSchedule();
renderPersonal();
updateStatus();
syncClock().then(() => {
  tick();
  setInterval(tick, 1_000);
  setInterval(syncClock, 5 * minute);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) syncClock().then(() => tick());
  });
});
