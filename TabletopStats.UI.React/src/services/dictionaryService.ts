import ky from "ky";
import { ApiResponse } from "../models/ApiResponse";
import { RpgSystem } from "../models/RpgSystem";
import { baseUrl } from "../constants/const";

const apiRoute = "api/dictionary"

const dictionaryService = {
    async fetchRpgSystems(name: string) {
        return await ky.get(`${baseUrl}/${apiRoute}/GetRpgSystems?` + new URLSearchParams({ Name: name ?? "" }), {}).json<ApiResponse<RpgSystem[]>>()
    }
}


export default dictionaryService;