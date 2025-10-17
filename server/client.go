package main

import "github.com/gorilla/websocket"

type Client struct {
	socket *websocket.Conn

	// Channel for sending data
	receive chan []byte

	room *Room
}

// Read messages from the WebSocket connection
func (c *Client) read() {
	defer c.socket.Close()
	for {
		_, msg, err := c.socket.ReadMessage()
		if err != nil {
			break
		}
		c.room.forward <- msg
	}

}

// Write messages to the WebSocket connection
func (c *Client) write() {
	defer c.socket.Close()
	for msg := range c.receive {
		err := c.socket.WriteMessage(websocket.TextMessage, msg)
		if err != nil {
			break
		}
	}
}