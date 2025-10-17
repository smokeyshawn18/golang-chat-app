package main

import (
	"log"
	"net/http"
	"sync"

	"github.com/rs/cors"
)

// rooms is a map of room names to Room pointers.
var rooms = make(map[string]*Room)

// mu is a mutex to protect access to the rooms map.
var mu sync.Mutex

// getRoom returns the room with the given name, creating it if it doesn't exist.
func getRoom(name string) *Room {
	mu.Lock()
	defer mu.Unlock()

	if room, ok := rooms[name]; ok {
		return room
	}

	room := newRoom()
	rooms[name] = room
	go room.run()
	return room
}

func main() {
	// CORS handler
	c := cors.New(cors.Options{
		AllowedOrigins:   []string{"http://localhost:3000"},
		AllowCredentials: true,
	})

	handler := c.Handler(http.DefaultServeMux)

	// Handle all websocket connections for chat rooms dynamically
	http.HandleFunc("/room", func(w http.ResponseWriter, r *http.Request) {
		roomName := r.URL.Query().Get("name")
		if roomName == "" {
			http.Error(w, "Room name required", http.StatusBadRequest)
			return
		}
		room := getRoom(roomName)
		room.ServeHTTP(w, r)
	})

	log.Println("starting webserver on :8081")
	if err := http.ListenAndServe(":8081", handler); err != nil {
		log.Fatal("ListenAndServe:", err)
	}
}