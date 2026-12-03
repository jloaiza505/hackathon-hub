"use strict";

const zone = "Europe/Helsinki";
const minute = 60_000;
const workshops = [10, 0];
const schedule = [
  ["Thu, Dec 3 · Ground Hack", 3, "", [
    ["07:30", "Doors open and check-in", "Startup Sauna", [15]],
    ["08:00", "Anthropic credit window opens", "", [0]],
    ["08:30", "Ground Hack starts", "The Stage", [10, 0]],
    ["09:00", "Challenge reveal and sponsor briefs", "", [10, 0]],
    ["09:30", "Development starts", "", [0]],
    ["10:30", "CREEM workshop", "", workshops],
    ["11:00", "Lunch", "Food & Co, A Bloc, Otaniementie 12, 2nd floor", [], "13:00"],
    ["11:30", "Keenable workshop", "", workshops],
    ["12:00", "Runnable end-to-end demo", "Run from a fresh clone. Verify one real sponsor API call and check that the sample input produces the expected result.", [], "", true],
    ["13:00", "AWS workshop", "", workshops],
    ["14:00", "Boat (YC F26) workshop", "", workshops],
    ["14:00", "Cold plunge competition and sauna", "Startup Sauna, 3rd floor", [], "16:00"],
    ["15:00", "Verda workshop", "", workshops],
    ["16:00", "Feature freeze", "Stop adding features. Run the full demo, check setup instructions and credits, and rehearse the pitch.", [], "", true],
    ["16:30", "Dinner", "", [], "17:30"],
    ["17:30", "Submit and verify", "Submit the two-minute demo, GitHub repository link, and short project description. Confirm the submission went through and the links open.", [], "", true],
    ["18:00", "Submission deadline", "Demo, GitHub link and short description", [60, 30, 10, 5, 0]],
    ["18:15", "Pitches and judging", "", [10, 0]],
    ["20:45", "Top 40 announced", "", [10, 0]],
    ["21:00", "Winners pitch", "", [5, 0]],
    ["21:45", "Side challenge awards", "", [0]],
    ["22:15", "Close", "", []],
    ["22:30", "Coach to the hotel · Top 40", "", [10]],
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
    ["15:00", "Afterhack", "Co-hosted with Antler", [10, 0], "19:00"]
  ]],
  ["Sat, Dec 5 · Lapland", 5, "train", [
    ["", "Time with partners and investors"],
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

function renderSchedule() {
  const target = get("schedule");
  target.replaceChildren();
  for (const [heading, day, group, events] of schedule) {
    if (!visible(group)) continue;
    const block = element("section", "", "group");
    const list = element("ul", "", "event-list");
    block.append(element("h3", heading), list);
    for (const [hour, title, detail, , end, milestone] of events) {
      const row = element("li", "", "event");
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

function alertCandidates() {
  const candidates = [];
  for (const [, day, group, events] of schedule) {
    if (!visible(group)) continue;
    for (const [hour, title, , leads = []] of events) {
      for (const lead of leads) {
        const time = eventTime(day, hour);
        candidates.push({ id: [day, title, lead].join("|"), title, time, lead });
      }
    }
  }
  return candidates.concat(state.personal);
}

const deadline = eventTime(3, "18:00");
const nextEventDate = new Intl.DateTimeFormat("en-GB", {
  timeZone: zone, weekday: "short", day: "numeric", month: "short"
});

function renderNextEvent(now) {
  const timeLabel = get("next-event-time");
  if (!timeLabel) return;
  let nextTime = Infinity;
  let title = "No more scheduled events";
  let hour = "";
  for (const [, day, group, events] of schedule) {
    if (!visible(group)) continue;
    for (const [start, name] of events) {
      if (!start) continue;
      const time = eventTime(day, start);
      if (time < now || time >= nextTime) continue;
      nextTime = time;
      title = name;
      hour = start;
    }
  }
  const timeText = hour ? nextEventDate.format(nextTime) + " · " + hour + " Helsinki time" : "";
  const heading = get("title");
  if (heading.textContent !== title) heading.textContent = title;
  if (timeLabel.textContent !== timeText) timeLabel.textContent = timeText;
}

let lastPoll = Date.now() - 5 * minute;
function tick(now = Date.now()) {
  renderNextEvent(now);
  get("clock").textContent = showTime(now) + " Helsinki";
  const remaining = Math.ceil((deadline - now) / minute);
  get("countdown").textContent = now > deadline ? "Submission deadline passed" :
    remaining === 0 ? "Submission due now" :
    Math.floor(remaining / 1440) + "d " + (Math.floor(remaining / 60) % 24) + "h " + (remaining % 60) + "m remaining";

  const due = new Map();
  const earliest = Math.max(lastPoll, now - 60 * minute);
  for (const item of alertCandidates()) {
    const alertTime = item.time - item.lead * minute;
    if (alertTime < earliest || alertTime > now || state.sent.has(item.id)) continue;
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
  renderNextEvent(Date.now());
});
get("reminder").addEventListener("submit", event => {
  event.preventDefault();
  const form = event.currentTarget;
  const values = new FormData(form);
  const title = values.get("title").trim();
  const time = helsinkiTime(values.get("time"));
  const lead = Number(values.get("lead"));
  const now = Date.now();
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
tick();
setInterval(tick, 5_000);
document.addEventListener("visibilitychange", () => tick());
