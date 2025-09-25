"use client";

import { useEffect, useRef } from "react";
import { ChatMessage } from "./chat.type";
import { ChatBubble } from "./chatbubble";

type ChatListProps = {
  messages: ChatMessage[];
};

export function ChatList({ messages }: ChatListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="space-y-3 overflow-y-auto flex-1 px-2 pb-2">
      {messages.map((msg) => (
        <ChatBubble key={msg.id} message={msg} />
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
