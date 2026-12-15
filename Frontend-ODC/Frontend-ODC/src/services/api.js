import axios from "axios";

const API = axios.create({
    baseURL: "https://online-doctors-clinic.onrender.com"
});

export default API;
