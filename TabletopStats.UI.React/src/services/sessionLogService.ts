import ky from "ky";
import { SessionLog } from "../models/SessionLog";
import { GUID } from "../models/types/Guid";
import { PlayerSessionLogRequest } from "../models/SessionLogRequest";
import { ApiResponse } from "../models/ApiResponse";
import { CreateAdventurePayload, CreateCampaignPayload, CreateSessionLogPayload } from "../components/pages/StatsPage/components/types";
import { SessionSearchResult } from "../models/SessionSearchResult";
import { baseUrl } from "../constants/const";

const apiRoute = "api/sessionLog"

const sessionLogService = {
    async fetchPlayerSessionLogs(pageNumber: number, pageSize: number, playerId: GUID) {
        const model: PlayerSessionLogRequest = {
            playerId: playerId,
            pageSize: pageSize,
            pageNumber: pageNumber
        }
        return await ky.post(`${baseUrl}/${apiRoute}/GetPlayerLogs`, {json: model}).json<ApiResponse<SessionSearchResult>>()
    },
    async createCampaign(data: CreateCampaignPayload){
        return await ky.post(`${baseUrl}/${apiRoute}/CreateCampaign`, {json: data}).json<ApiResponse<boolean>>()
    },
    async createAdventure(data: CreateAdventurePayload){
        return await ky.post(`${baseUrl}/${apiRoute}/CreateAdventure`, {json: data}).json<ApiResponse<boolean>>()
    },
    async createSessionLog(data: CreateSessionLogPayload){
        return await ky.post(`${baseUrl}/${apiRoute}/CreateSessionLog`, {json: data}).json<ApiResponse<boolean>>()
    }
}


export default sessionLogService;
