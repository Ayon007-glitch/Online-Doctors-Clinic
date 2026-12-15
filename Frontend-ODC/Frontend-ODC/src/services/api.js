import axios from "axios";

const API = axios.create({

    baseURL: "http://localhost:8080"

});

export default API;





// Its main purpose is to create a reusable Axios instance so that you don't have to write the backend server address every time you make an API request.