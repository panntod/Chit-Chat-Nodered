import client from "../../client";

const baseUrl = process.env.NEXT_PUBLIC_REST_API_NODERED_URL;
const instance = client.api(baseUrl);

export const actionSendMessage = <T = unknown>(body: T) => {
  try {
    return instance.post("/message", body);
  } catch (error) {
    console.error("Error in Nodered:", error);
    throw error;
  }
};

export const actionTestMessage = <T = unknown>(body: T) => {
  try {
    return instance.post("/test", body);
  } catch (error) {
    console.error("Error in Nodered:", error);
    throw error;
  }
};
