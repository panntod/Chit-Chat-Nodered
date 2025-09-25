export type ChatMessage = {
  id: string;
  roomId: string;
  user: string;
  content: string;
  timestamp: string;
  fromSelf?: boolean;
};
