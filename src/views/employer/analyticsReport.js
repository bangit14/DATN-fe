// Hiring report built from the company's job posts and applications (the API has no view or save counts).

// How far along the pipeline an application's current status is: 0 applied, 1 reviewed, 2 shortlisted,
// 3 interviewed, 4 offered, 5 hired. Rejected / failed / withdrawn keep the furthest stage that status proves.
// ponytail: the API keeps only the current status, so a candidate rejected after an interview counts as "reviewed";
// a status history endpoint would make the funnel exact.
export const STAGE = {
  SUBMITTED: 0,
  WITHDRAWN: 0,
  VIEWED: 1,
  REJECTED: 1,
  SHORTLISTED: 2,
  INTERVIEWING: 3,
  INTERVIEWED: 3,
  FAILED: 3,
  OFFERED: 4,
  HIRED: 5,
};

export const RANGES = { "7_DAYS": 7, "30_DAYS": 30, "90_DAYS": 90, ALL: null };

const pct = (part, whole) => (whole > 0 ? Math.round((part / whole) * 1000) / 10 : 0);

/** Applications received within the range (by appliedAt); ALL keeps everything. */
export function inRange(apps, range, now = Date.now()) {
  const days = RANGES[range];
  if (!days) return apps;
  const since = now - days * 864e5;
  return apps.filter((a) => a.appliedAt && new Date(a.appliedAt).getTime() >= since);
}

/** Totals, funnel (cumulative: each step counts applications that reached it) and one row per job post. */
export function buildReport(posts, apps) {
  const reached = (list, stage) => list.filter((a) => (STAGE[a.status] ?? 0) >= stage).length;
  const total = apps.length;
  const interviewed = reached(apps, 3);
  const hired = apps.filter((a) => a.status === "HIRED").length;

  const funnel = [0, 1, 2, 3, 4, 5].map((stage) => ({ stage, count: reached(apps, stage), share: pct(reached(apps, stage), total) }));

  const rows = posts
    .map((post) => {
      const own = apps.filter((a) => String(a.jobPostId) === String(post.id));
      const ownHired = own.filter((a) => a.status === "HIRED").length;
      return {
        id: post.id,
        title: post.title,
        status: post.status,
        createdAt: post.createdAt,
        applications: own.length,
        interviewed: reached(own, 3),
        hired: ownHired,
        hireRate: pct(ownHired, own.length),
      };
    })
    .sort((a, b) => b.applications - a.applications || b.hired - a.hired);

  return {
    total,
    interviewed,
    hired,
    rejected: apps.filter((a) => a.status === "REJECTED" || a.status === "FAILED").length,
    hireRate: pct(hired, total),
    activePosts: posts.filter((p) => p.status === "ACTIVE").length,
    funnel,
    rows,
  };
}

/** CSV text (with a BOM so Excel opens Vietnamese correctly). */
export function toCsv(header, rows) {
  const cell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  return "﻿" + [header, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
}
