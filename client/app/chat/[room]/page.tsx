// app/chat/[room]/page.tsx

import ChatRoomClient from "@/components/ChatRoomClient";

export default async function ChatRoom({
  params,
}: {
  params: Promise<{ room: string }>;
}) {
  const { room } = await params; // unwrap the params Promise
  return <ChatRoomClient room={room} />;
}
