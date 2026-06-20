import axios from "axios";

const instance = axios.create({
  baseURL: "http://localhost:5000/api",
  withCredentials: true, // Indispensable pour envoyer et recevoir les cookies JWT
});

export default instance;
