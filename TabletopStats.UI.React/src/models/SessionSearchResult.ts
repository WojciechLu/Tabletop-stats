import { SessionLog } from "./SessionLog";

export interface SessionSearchResult {
    sessionLogs: SessionLog[],
    totalCount: number
}