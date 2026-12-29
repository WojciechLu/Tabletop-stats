import ky from "ky";
import { ApiResponse } from "../models/ApiResponse";
import { Player } from "../models/Player";

const apiRoute = "api/account"

const accountService = {
    async fetchAllAccounts() {
        return await ky.get(`http://localhost:5176/${apiRoute}`).json<ApiResponse<Player[]>>()
    }
}


export default accountService;