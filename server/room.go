package main

import (
	"log"
	"net/http"

	"github.com/gorilla/websocket"
)

type Room struct {
	clients map[*Client]bool
	join   chan *Client

	leave  chan *Client

	forward chan []byte
}

// Create a new Room instance
func newRoom() *Room {
	return &Room{
		forward: make(chan []byte),
		leave:  make(chan *Client),
		join: make(chan *Client),
		clients: make(map[*Client]bool),
	}
}

// Run the room to handle client join, leave, and message forwarding
func (r *Room) run() {
	for {
		select {
			// adding a user to a channel
			case client := <-r.join:
				r.clients[client] = true
			// removing a user from a channel
			case client := <-r.leave:
				delete(r.clients, client)
				close(client.receive)
			// forwarding messages to all clients in the room
			case msg := <-r.forward:
				for client:= range r.clients {
					client.receive <- msg
				}

		}
	}

}

// Upgrade a HTTP connection to a WebSocket and add the client to the room

const (
	socketBufferSize  = 1024
	messageBufferSize = 256
)

var upgrader = &websocket.Upgrader{
	ReadBufferSize:  socketBufferSize,
	WriteBufferSize: socketBufferSize,
	CheckOrigin: func(r *http.Request) bool {
		return true // Allow all connections
	},
}

func (r *Room) ServeHTTP(w http.ResponseWriter, req *http.Request) {
	 socket, err := upgrader.Upgrade(w, req, nil)
	 if err != nil {
		 log.Fatal("ServeHTTP:", err)
		 return
	 }
	 client := &Client{
		socket: socket,
		receive: make(chan []byte, messageBufferSize),
		room: r,
	 }
	 r.join <- client
	 defer func() {
		 r.leave <- client
	 }()

	 go client.write()
	 client.read()
}