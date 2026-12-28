import { RpgSystem } from "../../../../models/RpgSystem";
import { SessionLog } from "../../../../models/SessionLog";
import { GUID } from "../../../../models/types/Guid";

export type SessionLogFormValues = SessionLog;

export interface Campaign {
  campaignId: GUID;
  name: string;
  description?: string;
}

export interface Adventure {
  adventureId: GUID;
  campaignId: GUID;
  name: string;
  description?: string;
  rpgSystem: RpgSystem;
}

export interface CreateCampaignPayload {
  name: string;
  description?: string;
}

export interface CreateAdventurePayload {
  name: string;
  description?: string;
  campaignId: GUID;
}

export interface CreateAdventureWithCampaignPayload {
  name: string;
  description?: string;
  campaignId?: GUID;
  newCampaign?: CreateCampaignPayload;
}

export interface StatsFormProps {
  onSubmit: (data: SessionLogFormValues) => void;
}
