import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getLocalStorage } from "@/lib/local-storage";
import { cn } from "@/lib/utils";
import { ChatMessage } from "./chat.type";

type ChatBubbleProps = {
  message: ChatMessage;
};

export function ChatBubble({ message }: ChatBubbleProps) {
  const savedUsername = getLocalStorage<string>("chat_username");
  const isSelf = message.user === savedUsername;

  const formattedTime = new Date(message.timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div
      className={cn(
        "flex w-full mb-3",
        isSelf ? "justify-end" : "justify-start"
      )}
    >
      {!isSelf && (
        <Avatar className="w-8 h-8 mr-2 self-end">
          <AvatarFallback>
            {message.user.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
      )}
      <div className="max-w-[75%] flex flex-col items-end">
        <div
          className={cn(
            "rounded-xl px-4 py-2 text-sm shadow-sm break-words",
            isSelf
              ? "bg-blue-600 text-white rounded-br-none"
              : "bg-gray-200 text-gray-900 rounded-bl-none"
          )}
        >
          {message.content}
        </div>
        <span
          className={cn(
            "text-xs mt-1",
            isSelf
              ? "text-right text-gray-300 pr-1"
              : "text-left text-gray-500 pl-1"
          )}
        >
          {formattedTime}
        </span>
      </div>
    </div>
  );
}
