import ky from "ky";
import { ApiResponse } from "../models/ApiResponse";
import { RpgSystem } from "../models/RpgSystem";
import { SimpleName } from "../models/SimpleName";
import { baseUrl } from "../constants/const";

const apiRoute = "api/campaign"

const campaignService = {
    async fetchCampaigns() {
        return await ky.get(`${baseUrl}/${apiRoute}/GetCampaigns`).json<ApiResponse<SimpleName[]>>()
    },    
    async fetchAdventures() {
        return await ky.get(`${baseUrl}/${apiRoute}/GetAdventures`).json<ApiResponse<SimpleName[]>>()
    },
}


export default campaignService;