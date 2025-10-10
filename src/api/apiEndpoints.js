import BASE_URL from "./baseUrl";

const API = {
    LOGIN: `${BASE_URL}/auth/login/`,
    REGISTER: `${BASE_URL}/auth/register/`,
    LOGOUT: `${BASE_URL}/auth/logout`,



    // OWNER SIDE API 
    SUGGEST: `${BASE_URL}/suggest`,
    CREATE_ROOM: `${BASE_URL}/rooms/`,


};

export default API;
