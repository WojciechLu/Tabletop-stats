import { RpgSystem } from "../../../../models/RpgSystem";
import { GUID } from "../../../../models/types/Guid";
import { Player } from "../../../../models/Player";

export interface SessionLogFormValues {
  sessionName: string;
  description: string;
  startDate: string;
  startHour: string;
  endDate: string;
  endHour: string;
  rpgSystem?: RpgSystem;
  gameMaster?: Player;
  players: Player[];
  adventureId?: GUID;
  campaignId?: GUID;
  isOneShot: boolean;
}

export interface CreateSessionLogPayload {
  adventureId?: GUID;
  campaignId?: GUID;
  sessionName: string;
  description: string;
  startTime: string;
  endTime: string;
  rpgSystem: RpgSystem;
  gameMaster?: Player | null;
  players: Player[];
}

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
