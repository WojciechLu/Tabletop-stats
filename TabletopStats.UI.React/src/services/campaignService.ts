import ky from "ky";
import { ApiResponse } from "../models/ApiResponse";
import { RpgSystem } from "../models/RpgSystem";
import { SimpleName } from "../models/SimpleName";

const apiRoute = "api/campaign"

const campaignService = {
    async fetchCampaigns() {
        return await ky.get(`http://localhost:5176/${apiRoute}/GetCampaigns`).json<ApiResponse<SimpleName[]>>()
    },    
    async fetchAdventures() {
        return await ky.get(`http://localhost:5176/${apiRoute}/GetAdventures`).json<ApiResponse<SimpleName[]>>()
    },
}


export default campaignService;