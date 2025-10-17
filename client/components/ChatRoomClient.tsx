"use client";

import React, { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Send, MessageCircle, UserCircle2 } from "lucide-react";

interface Message {
  name: string;
  message: string;
}

export default function ChatRoomClient({ room }: { room: string }) {
  const searchParams = useSearchParams();
  const name = searchParams.get("name") || "Guest";
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const ws = useRef<WebSocket | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!name || !room) return;

    // ✅ Prevent multiple connections in React StrictMode
    if (ws.current) return;

    const socket = new WebSocket(`ws://localhost:8081/room?name=${room}`);
    ws.current = socket;

    socket.onopen = () => {
      setConnected(true);
      setLoading(false);
    };

    socket.onmessage = (event) => {
      const receivedMsg = JSON.parse(event.data);
      setMessages((prev) => [...prev, receivedMsg]);
    };

    socket.onclose = () => {
      setConnected(false);
      ws.current = null;
    };

    return () => {
      socket.close();
      ws.current = null;
    };
  }, [name, room]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = () => {
    if (ws.current && input.trim()) {
      const message = { name, message: input.trim() };
      ws.current.send(JSON.stringify(message));
      // ✅ Don't manually add it — assume server will broadcast it back
      setInput("");
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <Card className="w-full max-w-3xl border shadow-md">
        <CardHeader className="flex items-center justify-between border-b">
          <div className="flex items-center gap-3">
            <MessageCircle className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg font-semibold">
              Chat Room: {room}
            </CardTitle>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <UserCircle2 className="h-4 w-4" />
            {name}
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <ScrollArea className="h-[60vh] p-4" ref={scrollRef as any}>
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="flex gap-3 items-start">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {messages.map((msg, index) => (
                  <div
                    key={index}
                    className={`flex ${
                      msg.name === name ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`flex items-start gap-2 max-w-[70%] rounded-xl p-3 shadow-sm ${
                        msg.name === name
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-foreground"
                      }`}
                    >
                      <Avatar className="h-8 w-8">
                        <AvatarImage
                          src={`https://api.dicebear.com/7.x/initials/svg?seed=${msg.name}`}
                        />
                        <AvatarFallback>{msg.name[0]}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold text-sm">{msg.name}</p>
                        <p className="text-sm break-words">{msg.message}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>

        <CardFooter className="border-t p-4 flex items-center gap-2">
          <Input
            type="text"
            placeholder="Type your message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            className="flex-1"
          />
          <Button
            onClick={sendMessage}
            disabled={!connected || !input.trim()}
            className="gap-2"
          >
            <Send className="h-4 w-4" /> Send
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
