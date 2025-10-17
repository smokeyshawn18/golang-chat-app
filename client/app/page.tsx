"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function Home() {
  const [name, setName] = useState("");
  const [room, setRoom] = useState("");
  const router = useRouter();

  const joinRoom = () => {
    if (name && room) {
      router.push(`/chat/${room}?name=${name}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-gray-800 border border-gray-700">
        <CardHeader className="space-y-1">
          <CardTitle className="text-3xl font-bold text-center text-white">
            Bubbly
          </CardTitle>
          <CardDescription className="text-center text-gray-300">
            Join a chat room and start connecting
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-medium text-gray-200">
              Your Name
            </Label>
            <Input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="w-full bg-gray-700 text-white border-gray-600 placeholder-gray-400"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="room" className="text-sm font-medium text-gray-200">
              Room Name
            </Label>
            <Input
              id="room"
              type="text"
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              placeholder="Enter room name"
              className="w-full bg-gray-700 text-white border-gray-600 placeholder-gray-400"
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button
            onClick={joinRoom}
            className="w-full bg-white text-black hover:bg-gray-200"
            disabled={!name || !room}
          >
            Join Room
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
