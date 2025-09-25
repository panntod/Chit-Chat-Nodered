import axios, { AxiosInstance } from "axios";

const STATIC_ACCESS_TOKEN = "VbzrZVhwDI9BfFcKEAJQw9Q1OknHs8NA";

const apiNodeRed = (baseURL?: string): AxiosInstance => {
  const instance = axios.create({
    baseURL: baseURL || process.env.NEXT_PUBLIC_REST_API_NODERED_URL, // The base URL for the Node-RED REST API.
    timeout: 300000,
  });

  return instance;
};

export default apiNodeRed;
