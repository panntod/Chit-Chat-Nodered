import client from "../../client";

export const actionGetMessages = async (url = "") => {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_REST_API_NODERED_URL;
    const instance = client.api(baseUrl);

    const response = await instance.get("/messages?room_id=" + url);

    if (response.status !== 200) {
      throw new Error("Failed to fetch messages");
    }

    // Debug
    // console.log("Fetched messages:", response?.data?.data);

    return response.data?.data || [];
  } catch (error) {
    console.error("Error fetching messages from Node-RED:", error);
    throw error;
  }
};
