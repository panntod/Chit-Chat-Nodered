"use client";

import { ChatInput, ChatList, ChatMessage } from "@/components/chat";
import { getLocalStorage, setLocalStorage } from "@/lib/local-storage";
import { actionGetMessages } from "@/services/useGetMessage.service";
import { actionSendMessage } from "@/services/usePostMessage.service";
import { useEffect, useRef, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import useSubscription from "../../client/socket/useSubscription";

export default function Home() {
  const roomId = "1";
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [username, setUsername] = useState<string>("");

  const scrollRef = useRef<HTMLDivElement>(null);

  // Debugging: Uncomment to test subscription
  // const test = useSubscription("test");
  // console.log(test);

  // Realtime via MQTT
  const messagesMqtt = useSubscription(`chat/${roomId}`);
  const incoming = messagesMqtt.message?.messageParse;

  // Debug
  console.log("Incoming MQTT message:", messagesMqtt);

  // Scroll ke bawah saat ada pesan baru
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Ambil username dari localStorage
  useEffect(() => {
    const saved = getLocalStorage<string>("chat_username");
    if (saved?.trim()) {
      setUsername(saved);
    } else {
      const name = window.prompt("Masukkan nama kamu:");
      if (name?.trim()) {
        setLocalStorage("chat_username", name.trim());
        setUsername(name.trim());
      } else {
        setUsername("Anonymous");
      }
    }
  }, []);

  // Ambil pesan awal dari backend
  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const res = await actionGetMessages(roomId);
        if (Array.isArray(res)) {
          const mapped: ChatMessage[] = res.map((m) => ({
            id: m.id,
            roomId: m.room_id,
            user: m.sender_id,
            content: m.content,
            timestamp: m.sent_at || m.created_at,
          }));
          setMessages(mapped);
        }
      } catch (err) {
        console.error("Gagal ambil pesan:", err);
      }
    };
    fetchMessages();
  }, [roomId]);

  // Tambahkan pesan dari MQTT
  useEffect(() => {
    if (
      incoming &&
      incoming.room_id === roomId &&
      !messages.some((m) => m.id === incoming.id)
    ) {
      const newMsg: ChatMessage = {
        id: incoming.id,
        roomId: incoming.room_id,
        user: incoming.sender_id,
        content: incoming.content,
        timestamp: incoming.sent_at || new Date().toISOString(),
      };
      setMessages((prev) => [...prev, newMsg]);
    }
  }, [incoming, roomId, messages]);

  // Kirim pesan
  const handleSend = async (content: string) => {
    const newMsg: ChatMessage = {
      id: uuidv4(),
      roomId,
      user: username || "You",
      content,
      timestamp: new Date().toISOString(),
    };

    // Optimistic update
    setMessages((prev) => [...prev, newMsg]);

    try {
      await actionSendMessage({
        id: newMsg.id,
        room_id: newMsg.roomId,
        sender_id: newMsg.user,
        content: newMsg.content,
        sent_at: newMsg.timestamp,
      });
    } catch (error) {
      console.error("Gagal mengirim pesan:", error);
    }
  };

  return (
    <main className="max-w-xl mx-auto p-6 h-screen flex flex-col">
      <h1 className="text-xl font-bold mb-4">Realtime Chat</h1>
      <div className="flex-1 overflow-y-auto mb-4">
        <ChatList messages={messages} />
        <div ref={scrollRef} />
      </div>
      <ChatInput onSend={handleSend} />
    </main>
  );
}
