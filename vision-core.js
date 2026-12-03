/* vision-core.js
   One shared definition of the church's goals and milestones, used by the Year Planner
   (where they are edited, on its Goals tab) and by the Term Diary (which shows them).
   The goals live in the shared planner database as goals/<id> documents:
     { id, horizon: "q"|"y"|"3"|"10", title, note, team, status, due: "YYYY-MM-DD", progress, short }
   Nothing in here talks to the network; it only converts and formats. */
(function (root) {
  "use strict";

  var HORIZON_NAMES = { q: "Quarterly", y: "Yearly", "3": "Three-year", "10": "Ten-year" };
  var MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

  /* The Planner uses "missed"; the Term Diary uses "failed". */
  function toDiaryStatus(s) { return s === "missed" ? "failed" : (s || "planned"); }
  function fromDiaryStatus(s) { return s === "failed" ? "missed" : (s || "planned"); }

  /* The current goals, as set on 3 December 2026. Loading these only adds goals that are
     not already there, so it never overwrites an edit. */
  var SEED = [
    { id: "m-youth", horizon: "q", due: "2026-03-31", team: "grow", status: "attempted", title: "Youth Group / Young Adults reset", note: "KOGYouth and the young adults group restructured. Growth group studies now running on their own cycle.", short: "Action initiatives" },
    { id: "m-mtm", horizon: "q", due: "2026-03-31", team: "go", status: "achieved", title: "Meet the Minister reset", note: "Now a standing monthly lunch with a fixed running order.", short: "Action initiatives" },
    { id: "m-eec", horizon: "q", due: "2026-03-31", team: "go", status: "attempted", title: "Easy English class", note: "Listed as an initiative on the KOG charts. Status to confirm.", short: "Action initiatives" },
    { id: "m-pantry", horizon: "q", due: "2026-03-31", team: "gregarious", status: "attempted", title: "St Paul's Pantry", note: "Listed as an initiative on the KOG charts. Status to confirm.", short: "Action initiatives" },
    { id: "m-915", horizon: "q", due: "2026-06-30", team: "glorify", status: "achieved", title: "9:15 Service Launch", note: "Restructured 9:15 service launched, with service-leader training and supporting documentation built around it.", short: "The four named milestones" },
    { id: "m-wtl", horizon: "q", due: "2026-06-30", team: "go", status: "progress", title: "Welcome to Life ministries", note: "Pathway naming settled in September; the Life Course runs 18 Oct to 15 Nov as this term's integration engine.", short: "The four named milestones" },
    { id: "m-paws", horizon: "q", due: "2026-06-30", team: "glue", status: "planned", title: "PAWS Project completion", note: "Named on the KOG charts as a mid-year milestone. Status to confirm.", short: "The four named milestones" },
    { id: "m-sre", horizon: "q", due: "2026-06-30", team: "governance", status: "achieved", title: "SRE Fund Launch", note: "St Paul's Scripture Fund established, Parish Council approved, tax-deductible, brochure printed.", short: "The four named milestones" },
    { id: "g-dec-wtl", horizon: "q", due: "2026-12-31", team: "go", status: "planned", title: "Welcome to Life course: 5 people", note: "", short: "Action initiatives" },
    { id: "g-dec-concert", horizon: "q", due: "2026-12-31", team: "go", status: "planned", title: "Christmas concert 20 Dec: 120+ people", note: "", short: "Action initiatives" },
    { id: "g-dec-wh", horizon: "q", due: "2026-12-31", team: "gregarious", status: "planned", title: "Welcome Home course: 4 households", note: "", short: "Action initiatives" },
    { id: "g-dec-hall", horizon: "q", due: "2026-12-31", team: "glue", status: "planned", title: "Hall dress rehearsal: set up and pack down", note: "", short: "Action initiatives" },
    { id: "m-75", horizon: "y", due: "2026-12-31", team: "", status: "progress", progress: "52 / 75", title: "75 households serving densely", note: "Across three congregations and fellowships. This is the number every G7 team's Term 4 focus rolls up into.", short: "The milestone all six teams serve" },
    { id: "m-500", horizon: "10", due: "2036-12-31", team: "go", status: "planned", title: "500 households within a 10-minute radius", note: "Across 10 fellowships. Visitors welcomed warmly at the front gate. Members gladly sharing testimonies of ten years of God's goodness. 10% of members sent to new ministries.", short: "500 households" }
  ];

  var SHORT_DEFAULT = {
    q: "Action initiatives",
    y: "The milestone all six teams serve",
    "3": "Where the shape of the church changes",
    "10": "500 households"
  };

  function formatDue(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
    if (!m) return "";
    return parseInt(m[3], 10) + " " + MONTHS[parseInt(m[2], 10) - 1] + " " + m[1];
  }

  function entries(goalDocs) {
    /* goalDocs: [[id, data], ...] */
    return (goalDocs || []).map(function (e) {
      var d = e[1] || {};
      return Object.assign({}, d, { id: d.id || e[0] });
    }).filter(function (g) { return g.title; });
  }

  function byDue(a, b) { return (a.due || "9").localeCompare(b.due || "9"); }

  function itemOf(g) {
    var note = g.note || "";
    if (g.progress) note = "Progress: " + g.progress + (note ? ". " + note : "");
    return { id: g.id, t: g.title, s: toDiaryStatus(g.status), note: note };
  }

  /* Goals -> the groups the Term Diary's milestone section displays.
     Returns { foreground: [...], rest: [...] } so the diary can slot its own
     "Gained along the way" and "On the horizon" groups between them. */
  function goalsToMilestones(goalDocs) {
    var gs = entries(goalDocs), out = { foreground: [], rest: [] };

    var q = gs.filter(function (g) { return g.horizon === "q"; }).sort(byDue), seen = {};
    q.forEach(function (g) {
      var key = g.due || "none";
      if (!seen[key]) {
        var m = /^(\d{4})-(\d{2})/.exec(g.due || "");
        seen[key] = { group: "Foreground — " + (m ? MONTHS[parseInt(m[2], 10) - 1] + " " + m[1] : "undated"),
          due: formatDue(g.due), horizon: g.short || SHORT_DEFAULT.q, items: [] };
        out.foreground.push(seen[key]);
      }
      seen[key].items.push(itemOf(g));
    });

    function single(h, name) {
      var list = gs.filter(function (g) { return g.horizon === h; }).sort(byDue);
      var items = list.map(itemOf);
      if (!items.length && h === "3")
        items = [{ id: "m-3yr-tbc", t: "To be confirmed", s: "planned", note: "David to confirm the 3-year milestones." }];
      if (!items.length) return;
      var first = list[0] || {};
      out.rest.push({ group: name, due: formatDue(first.due) || (h === "3" ? "31 December 2028" : ""),
        horizon: first.short || SHORT_DEFAULT[h], items: items });
    }
    single("y", "Mid-ground — 1 year");
    single("3", "Background — 3 years");
    single("10", "Beyond the horizon — 10 years");
    return out;
  }

  /* Everything another app or task needs, as one plain object (saved as vision.json). */
  function exportVision(goalDocs, extra) {
    var gs = entries(goalDocs).sort(byDue), o = { horizons: {} };
    Object.keys(HORIZON_NAMES).forEach(function (h) {
      o.horizons[h] = { name: HORIZON_NAMES[h], goals: gs.filter(function (g) { return g.horizon === h; }).map(function (g) {
        return { id: g.id, title: g.title, status: g.status || "planned", team: g.team || "", due: g.due || "", progress: g.progress || "", note: g.note || "" };
      }) };
    });
    o.generated = (extra && extra.generated) || new Date().toISOString();
    return o;
  }

  function openFirst(a, b) {
    var ao = a.status === "achieved" ? 1 : 0, bo = b.status === "achieved" ? 1 : 0;
    return ao - bo || byDue(a, b);
  }

  /* Plain text for prayers, devotionals, Bible studies and the Companion booklet. */
  function summaryText(goalDocs, today) {
    var gs = entries(goalDocs), t = today || new Date().toISOString().slice(0, 10), lines = [];
    function show(g) {
      var s = g.title;
      if (g.progress) s += " (" + g.progress + ")";
      if (g.due) s += ", by " + formatDue(g.due);
      if (g.status === "achieved") s += " [achieved]";
      return "- " + s;
    }
    ["10", "3", "y"].forEach(function (h) {
      var list = gs.filter(function (g) { return g.horizon === h; }).sort(byDue);
      lines.push(HORIZON_NAMES[h] + ":");
      if (!list.length) lines.push("- To be confirmed");
      list.forEach(function (g) { lines.push(show(g)); });
      lines.push("");
    });
    var open = gs.filter(function (g) { return g.horizon === "q" && g.status !== "achieved" && (g.due || "9") >= t; }).sort(byDue);
    var done = gs.filter(function (g) { return g.horizon === "q" && (g.status === "achieved" || (g.due || "9") < t); }).sort(byDue);
    lines.push("Quarterly (still open):");
    if (!open.length) lines.push("- None");
    open.forEach(function (g) { lines.push(show(g)); });
    lines.push("");
    lines.push("Quarterly (done or past):");
    done.forEach(function (g) { lines.push(show(g)); });
    return lines.join("\n").replace(/\n+$/, "\n");
  }

  /* Which seed goals are missing from the store (so loading never overwrites). */
  function missingSeed(goalDocs) {
    var have = {};
    (goalDocs || []).forEach(function (e) { have[e[0]] = true; });
    return SEED.filter(function (g) { return !have[g.id]; });
  }

  var api = { SEED: SEED, HORIZON_NAMES: HORIZON_NAMES, toDiaryStatus: toDiaryStatus, fromDiaryStatus: fromDiaryStatus,
    formatDue: formatDue, goalsToMilestones: goalsToMilestones, exportVision: exportVision,
    summaryText: summaryText, missingSeed: missingSeed };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.G7Vision = api;
})(typeof window !== "undefined" ? window : this);
