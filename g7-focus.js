/* g7-focus.js
   The G7 focus for each part of the year, taken from column A of the Yearly Planner
   ("2027 Draft" sheet). One list, shown by the Year Planner, the Term Diary and the Roster,
   so everyone sees what their team is meant to be concentrating on that month.

   Each focus runs from its first Sunday (column C) to the Saturday before the next one.
   To change a focus, edit FOCUS below (English and Simplified Chinese; 繁 is made by kog-shell.js).
   Nothing here talks to the network. */
(function (root) {
  "use strict";

  var TEAMS = {
    glorify:    ["Glorify",    "荣耀", "#C0392B"],
    grow:       ["Grow",       "成长", "#1A5276"],
    go:         ["Go",         "差派", "#1E8449"],
    giftedness: ["Giftedness", "恩赐", "#6C3483"],
    gregarious: ["Gregarious", "关怀", "#CA6F1E"],
    glue:       ["Glue",       "后勤", "#7D6608"],
    governance: ["Governance", "治理", "#B38A00"]
  };

  var FOCUS = [
    { from: "2027-01-01", teams: ["governance"],
      en: "Coming back from holidays, new people visiting: building up for Commission and Vision Sundays",
      zh: "假期归来，迎接新朋友：为差遣主日与异象主日作预备" },
    { from: "2027-02-28", teams: ["gregarious"], en: "Prayer and outings", zh: "祷告与外出团契" },
    { from: "2027-03-28", teams: ["go"], en: "Mission: local outreach", zh: "宣教：本地外展" },
    { from: "2027-05-02", teams: ["giftedness"], en: "Discovery", zh: "发掘恩赐" },
    { from: "2027-06-06", teams: ["go"], en: "Missionaries", zh: "宣教士" },
    { from: "2027-07-04", teams: ["gregarious"], en: "Winter warmers", zh: "冬日暖心聚会" },
    { from: "2027-08-08", teams: ["grow"], en: "Conferences and training", zh: "特会与培训" },
    { from: "2027-09-12", teams: ["giftedness", "governance"], en: "Launching new ministries", zh: "开展新事工" },
    { from: "2027-10-10", teams: ["grow"], en: "Going deep in the Word and prayer", zh: "在话语与祷告中扎根" },
    { from: "2027-11-14", teams: ["glorify"], en: "Thanksgiving and pledging", zh: "感恩与认献" },
    { from: "2027-11-28", teams: ["go", "glorify"], en: "Christmas", zh: "圣诞" }
  ];
  var LAST = "2027-12-31";

  var MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function parse(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function iso(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function dayBefore(s) { var d = parse(s); d.setDate(d.getDate() - 1); return iso(d); }
  FOCUS.forEach(function (f, i) { f.to = i + 1 < FOCUS.length ? dayBefore(FOCUS[i + 1].from) : LAST; });

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function enDate(s) { var d = parse(s); return d.getDate() + " " + MON[d.getMonth()]; }
  function zhDate(s) { var d = parse(s); return (d.getMonth() + 1) + "月" + d.getDate() + "日"; }
  function whenText(kind, s, zh) { return zh ? (kind === "from" ? zhDate(s) + "起" : "至" + zhDate(s)) : kind + " " + enDate(s); }

  /* the focus that applies on a date (YYYY-MM-DD), or null */
  function forDate(s) {
    for (var i = 0; i < FOCUS.length; i++) if (s >= FOCUS[i].from && s <= FOCUS[i].to) return FOCUS[i];
    return null;
  }
  /* the Sundays of a month, as YYYY-MM-DD */
  function sundays(y, m0) {
    var d = new Date(y, m0, 1), out = [];
    while (d.getDay() !== 0) d.setDate(d.getDate() + 1);
    for (; d.getMonth() === m0; d.setDate(d.getDate() + 7)) out.push(iso(d));
    return out;
  }
  /* the focuses whose Sundays fall in a month (m0 = 0..11), as in the planner's date column.
     "from"/"to" give the first/last Sunday when the focus starts or ends part-way through the month. */
  function inMonth(y, m0) {
    var su = sundays(y, m0), out = [];
    FOCUS.forEach(function (f) {
      var mine = su.filter(function (s) { return s >= f.from && s <= f.to; });
      if (!mine.length) return;
      out.push({ f: f, from: mine[0] !== su[0] ? mine[0] : null, to: mine[mine.length - 1] !== su[su.length - 1] ? mine[mine.length - 1] : null });
    });
    return out;
  }

  /* mode: "auto" (English, swapped to Chinese by g7-i18n.js), "en", "zh" or "both" */
  function teamHTML(k, mode) {
    var t = TEAMS[k] || [k, k, "#1A6B7A"];
    var name = mode === "zh" ? t[1] : mode === "both" ? t[0] + " " + t[1] : t[0];
    return '<b class="g7f-team" style="color:' + t[2] + '">' + esc(name) + "</b>";
  }
  function textHTML(f, mode) {
    if (mode === "zh") return esc(f.zh);
    if (mode === "both") return esc(f.en) + '<span class="g7f-zh">' + esc(f.zh) + "</span>";
    return esc(f.en);
  }
  function chip(f, mode, from, to) {
    var c = (TEAMS[f.teams[0]] || [0, 0, "#1A6B7A"])[2], h = '<span class="g7f" style="border-left-color:' + c + '">';
    h += f.teams.map(function (k) { return teamHTML(k, mode); }).join('<span class="g7f-sep"> · </span>');
    h += '<span class="g7f-text">' + textHTML(f, mode) + "</span>";
    var zh = mode === "zh", w = [];
    if (from) w.push(whenText("from", from, zh));
    if (to) w.push(whenText("to", to, zh));
    if (w.length) h += '<span class="g7f-when">' + w.map(esc).join(" ") + "</span>";
    return h + "</span>";
  }
  function monthHTML(y, m0, mode) {
    var list = inMonth(y, m0);
    if (!list.length) return "";
    return '<span class="g7f-month" data-g7-focus>' + list.map(function (x) { return chip(x.f, mode || "auto", x.from, x.to); }).join("") + "</span>";
  }
  function dayHTML(s, mode) {
    var f = forDate(s);
    return f ? chip(f, mode || "auto") : "";
  }
  function hasYear(y) { return FOCUS.some(function (f) { return f.from.slice(0, 4) === String(y) || f.to.slice(0, 4) === String(y); }); }

  /* English → Simplified pairs for g7-i18n.js and the Term Diary's own word list */
  function zhPairs() {
    var o = {};
    Object.keys(TEAMS).forEach(function (k) { o[TEAMS[k][0]] = TEAMS[k][1]; });
    FOCUS.forEach(function (f) { o[f.en] = f.zh; });
    for (var m = 0; m < 12; m++) inMonth(2027, m).forEach(function (x) {
      if (x.from) o[whenText("from", x.from, false)] = whenText("from", x.from, true);
      if (x.to) o[whenText("to", x.to, false)] = whenText("to", x.to, true);
    });
    o["Add a note for the month"] = "为本月添加备注";
    o["G7 focus"] = "G7 重点";
    o["G7 focus this month"] = "本月 G7 重点";
    o["G7 focus, from the Yearly Planner"] = "G7 重点（取自年度计划表）";
    return o;
  }

  var CSS = ".g7f-month{display:inline-flex;flex-wrap:wrap;gap:6px 10px;align-items:center;vertical-align:middle}" +
    ".g7f{display:inline-flex;flex-wrap:wrap;align-items:baseline;gap:0 6px;border-left:4px solid #1A6B7A;padding:2px 8px;" +
    "background:rgba(26,107,122,.06);border-radius:0 4px 4px 0;font-size:13px;line-height:1.45;font-style:normal;color:#212121}" +
    ".g7f-team{font-weight:700;letter-spacing:.01em}.g7f-sep{color:#8A8A8A}.g7f-text{font-weight:400}" +
    ".g7f-zh{display:block;color:#5C5C5C}.g7f-when{color:#5C5C5C;font-size:12px}" +
    "@media (prefers-color-scheme:dark){:root:not([data-theme=light]) .g7f{color:inherit;background:rgba(255,255,255,.06)}}" +
    ":root[data-theme=dark] .g7f{color:inherit;background:rgba(255,255,255,.06)}";
  function addStyle() {
    if (document.getElementById("g7f-style")) return;
    var s = document.createElement("style"); s.id = "g7f-style"; s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }
  if (typeof document !== "undefined") addStyle();
  if (root.G7I18N) root.G7I18N.init({ zh: zhPairs() });

  root.G7Focus = { FOCUS: FOCUS, TEAMS: TEAMS, forDate: forDate, inMonth: inMonth, monthHTML: monthHTML,
                   dayHTML: dayHTML, hasYear: hasYear, zhPairs: zhPairs };
})(typeof window !== "undefined" ? window : this);
