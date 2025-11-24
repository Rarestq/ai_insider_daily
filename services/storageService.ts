import { DailyReport, Source, SourceType } from "../types";

const SOURCES_KEY = "ai_insider_sources";
const REPORTS_KEY = "ai_insider_reports";

const DEFAULT_SOURCES: Source[] = [
  { id: "1", name: "Hacker News (AI)", url: "https://hnrss.org/newest?q=AI", type: SourceType.RSS, enabled: true },
  { id: "2", name: "Andrej Karpathy", url: "UCXUPKJO5MZQN11PqgIvyuvQ", type: SourceType.YOUTUBE, enabled: true },
  { id: "3", name: "Lex Fridman", url: "UCSHZKyawb77ixDdsGog4iWA", type: SourceType.YOUTUBE, enabled: true },
  { id: "4", name: "Google", url: "UCK8sQmJBp8GCxrOtXWBpyEA", type: SourceType.YOUTUBE, enabled: true },
  { id: "5", name: "Anthropic", url: "UCrDwWp7EBBv4NwvScIpBDOA", type: SourceType.YOUTUBE, enabled: true },
  { id: "6", name: "Y Combinator", url: "UCcefcZRL2oaA_uBNeo5UOWg", type: SourceType.YOUTUBE, enabled: true },
  { id: "7", name: "Lenny's Podcast", url: "UC6t1O76G0jYXOAoYCm153dA", type: SourceType.YOUTUBE, enabled: true },
];

export const getSources = (): Source[] => {
  const stored = localStorage.getItem(SOURCES_KEY);
  if (!stored) return DEFAULT_SOURCES;
  
  // Merge defaults with stored to ensure new defaults appear if storage exists but is old
  // In a real app, you might want more complex merging logic.
  // For this MVP, if the user has customized sources, we keep them. 
  // If the user has NEVER added sources (fresh load), we return defaults.
  // To force update defaults for this session, we can just return parsed stored.
  return JSON.parse(stored);
};

export const saveSources = (sources: Source[]) => {
  localStorage.setItem(SOURCES_KEY, JSON.stringify(sources));
};

export const getReports = (): DailyReport[] => {
  const stored = localStorage.getItem(REPORTS_KEY);
  return stored ? JSON.parse(stored) : [];
};

export const saveReport = (report: DailyReport) => {
  const reports = getReports();
  // Prepend new report
  const updated = [report, ...reports];
  localStorage.setItem(REPORTS_KEY, JSON.stringify(updated));
};

export const getReportById = (id: string): DailyReport | undefined => {
  const reports = getReports();
  return reports.find(r => r.id === id);
};

export const deleteReport = (id: string) => {
  const reports = getReports();
  const updated = reports.filter(r => r.id !== id);
  localStorage.setItem(REPORTS_KEY, JSON.stringify(updated));
};