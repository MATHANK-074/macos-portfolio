export const CALENDAR_CATEGORIES = [
  { id: "development", label: "Development", color: "#0A84FF" },
  { id: "coding", label: "Coding", color: "#FF9F0A" },
  { id: "learning", label: "Learning", color: "#30D158" },
  { id: "research", label: "Research", color: "#BF5AF2" },
  { id: "maintenance", label: "Maintenance", color: "#64D2FF" },
  { id: "planning", label: "Planning", color: "#8E8E93" },
  { id: "holiday", label: "Holiday", color: "#FF453A" },
];

export const CATEGORY_MAP = Object.fromEntries(
  CALENDAR_CATEGORIES.map((cat) => [cat.id, cat])
);

export const calendarEvents = [
  {
    id: "multi-agent-development-2027-01-01",
    title: "Multi-Agent AI Project Development",
    date: "2027-01-01",
    time: "10:00",
    displayTime: "10:00 AM",
    timezone: "Asia/Kolkata",
    category: "development",
    description:
      "Work on multi-agent architecture, agent coordination, tool integration and core project functionality.",
    status: "planned",
    allDay: false,
    projectId: null,
  },
  {
    id: "dsa-sql-practice-2027-01-04",
    title: "DSA & SQL Practice",
    date: "2027-01-04",
    time: "18:30",
    displayTime: "6:30 PM",
    timezone: "Asia/Kolkata",
    category: "coding",
    description:
      "Practice data structures, algorithms, SQL queries and problem-solving techniques.",
    status: "planned",
    allDay: false,
    projectId: null,
  },
  {
    id: "mongodb-learning-2027-01-08",
    title: "MongoDB Learning Session",
    date: "2027-01-08",
    time: "17:00",
    displayTime: "5:00 PM",
    timezone: "Asia/Kolkata",
    category: "learning",
    description:
      "Study MongoDB fundamentals, document modeling, CRUD operations and Node.js integration.",
    status: "planned",
    allDay: false,
    projectId: null,
  },
  {
    id: "krishiguard-bug-fixes-2027-01-11",
    title: "KrishiGuard Bug Fixes",
    date: "2027-01-11",
    time: "19:00",
    displayTime: "7:00 PM",
    timezone: "Asia/Kolkata",
    category: "development",
    description:
      "Review application issues, improve stability and resolve identified functionality bugs.",
    status: "planned",
    allDay: false,
    projectId: "krishiguard",
  },
  {
    id: "pongal-holiday-2027-01-14",
    title: "Pongal Holiday",
    date: "2027-01-14",
    time: null,
    displayTime: "All day",
    timezone: "Asia/Kolkata",
    category: "holiday",
    description: "Scheduled holiday and development break.",
    status: "scheduled",
    allDay: true,
    projectId: null,
  },
  {
    id: "github-repo-maintenance-2027-01-17",
    title: "GitHub Repository Maintenance",
    date: "2027-01-17",
    time: "16:00",
    displayTime: "4:00 PM",
    timezone: "Asia/Kolkata",
    category: "maintenance",
    description:
      "Review repository documentation, project structure and outstanding maintenance tasks.",
    status: "planned",
    allDay: false,
    projectId: null,
  },
  {
    id: "explore-mcp-integrations-2027-01-21",
    title: "Explore MCP Integrations",
    date: "2027-01-21",
    time: "18:00",
    displayTime: "6:00 PM",
    timezone: "Asia/Kolkata",
    category: "research",
    description:
      "Explore Model Context Protocol servers and their integration into development workflows.",
    status: "planned",
    allDay: false,
    projectId: null,
  },
  {
    id: "mongodb-mock-assessment-2027-01-24",
    title: "MongoDB Mock Assessment",
    date: "2027-01-24",
    time: "10:00",
    displayTime: "10:00 AM",
    timezone: "Asia/Kolkata",
    category: "learning",
    description:
      "Practice certification-style MongoDB questions and review weak areas.",
    status: "planned",
    allDay: false,
    projectId: null,
  },
  {
    id: "republic-day-2027-01-26",
    title: "Republic Day",
    date: "2027-01-26",
    time: null,
    displayTime: "All day",
    timezone: "Asia/Kolkata",
    category: "holiday",
    description: "National holiday.",
    status: "scheduled",
    allDay: true,
    projectId: null,
  },
  {
    id: "monthly-development-review-2027-01-30",
    title: "Monthly Development Review",
    date: "2027-01-30",
    time: "17:00",
    displayTime: "5:00 PM",
    timezone: "Asia/Kolkata",
    category: "planning",
    description:
      "Review project progress, learning milestones and development goals for the upcoming month.",
    status: "planned",
    allDay: false,
    projectId: null,
  },
];

export function formatLocalDateStr(d) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function formatEventLongDate(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const local = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(local);
}

export function getUpcomingEvents(events = calendarEvents, referenceDate = new Date(), limit = 3) {
  const todayStr = formatLocalDateStr(referenceDate);
  const pad = (n) => String(n).padStart(2, "0");
  const nowTime = `${pad(referenceDate.getHours())}:${pad(referenceDate.getMinutes())}`;

  return [...events]
    .filter((ev) => {
      if (ev.date > todayStr) return true;
      if (ev.date < todayStr) return false;
      if (ev.allDay || !ev.time) return true;
      return ev.time >= nowTime;
    })
    .sort((a, b) => {
      if (a.date !== b.date) return a.date < b.date ? -1 : 1;
      const ta = a.allDay || !a.time ? "00:00" : a.time;
      const tb = b.allDay || !b.time ? "00:00" : b.time;
      return ta.localeCompare(tb);
    })
    .slice(0, limit);
}

export default calendarEvents;
