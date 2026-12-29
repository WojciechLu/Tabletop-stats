import { GUID } from "./types/Guid";

export interface SimpleName {
    id: GUID,
    name: string,
    campaignId?: GUID
}