import ky from "ky";
import { ApiResponse } from "../models/ApiResponse";
import { Player } from "../models/Player";
import { baseUrl } from "../constants/const";

const apiRoute = "api/account"

const accountService = {
    async fetchAllAccounts() {
        return await ky.get(`${baseUrl}/${apiRoute}`).json<ApiResponse<Player[]>>()
    }
}


export default accountService;