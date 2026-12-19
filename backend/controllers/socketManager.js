import { Server } from "socket.io";


const connections = {};   
const messages = {};      
const timeOnline = {}; 
const cameraStates = {};
const names = {};
const screenStates = {};
const audioStates = {};
const callDuration = {};

const allowedOrigins = [
    "https://connecthubb-1rma.onrender.com",
];

export const connectToSocket = (server) => {
    const io = new Server(server, {
        cors: {
            origin: allowedOrigins,
            methods: ["GET", "POST"],
            allowedHeaders: ["*"],
            credentials: true
        }
    });

    io.on("connection", (socket) => {
          
        console.log("Client connected"); // Fired when a client wants to join a video call room identified by `path`.
       socket.on("join_call", (path, username) => {
            names[socket.id] = username || "Guest";
            if(connections[path] === undefined){ 
                connections[path] = [];
            }
            
            if (!connections[path].includes(socket.id)) {
                connections[path].push(socket.id);  //Register this client in the room
            }   
            timeOnline [socket.id] = new Date();  //Record join time for later diffing

            const roomNames = Object.fromEntries(
                connections[path].map((id) => [id, names[id]])
            );
             // Notify every client in the room that a new user has joined,
            // passing the new client's socket ID and the updated connections list.
            for(let a = 0; a < connections[path].length; a++){ 
                io.to(connections[path][a]).emit("user-joined", socket.id, connections[path], roomNames);
            }
            // Create camera status storage for this room
            if (!cameraStates[path]) {
                cameraStates[path] = {};
            }

            // Send existing participants' camera statuses to the newly joined user
            for (const [participantId, isOn] of Object.entries(cameraStates[path])) {
                if (participantId !== socket.id) {
                    io.to(socket.id).emit("camera-status", participantId, isOn);
                }
            }
                // Create audio status storage for this room
            if (!audioStates[path]) {
                audioStates[path] = {};
            }

            // Send existing participants' microphone statuses to the new user
            for (const [participantId, isOn] of Object.entries(audioStates[path])) {
                if (participantId !== socket.id) {
                    io.to(socket.id).emit("audio-status", participantId, isOn);
                }
            }
            // Create screen status storage for this room
            if (!screenStates[path]) {
                screenStates[path] = {};
            }
            // Send existing participants' screen statuses to the newly joined user
            for (const id of Object.keys(screenStates[path] || {})) {
                io.to(socket.id).emit("screen-status", id, true);
            }
            // If this room already has chat history, replay it for the newly joined client.
            if(messages[path] !== undefined){          
                for (let a=0; a < messages[path].length; ++a){
                    io.to(socket.id).emit("chat-message",
                        messages[path][a]["sender"],
                        messages[path][a]["data"],
                        messages[path][a]["socket-id-sender"]
                    );
                }
        }
        callDuration[path] = callDuration[path] || 0; // Initialize call duration for this room if not already set
        });


        // Forwards a WebRTC signaling message (offer/answer/ICE candidate)
        // from the sender to a specific recipient identified by `toId`.
        socket.on("signal", (toId, message) => {
            io.to(toId).emit("signal", socket.id, message);
        });
        socket.on("audio-status", (isOn) => {
            const room = Object.keys(connections).find(room =>
                connections[room].includes(socket.id)
            );

            if (!room) return;

            audioStates[room] ??= {};

            // Store microphone status
            audioStates[room][socket.id] = isOn;

            // Broadcast to other participants
            connections[room].forEach(participantId => {
                if (participantId !== socket.id) {
                    io.to(participantId).emit(
                        "audio-status",
                        socket.id,
                        isOn
                    );
                }
            });
        });
       socket.on("camera-status", (isOn) => {

    // Find which meeting this participant belongs to
    const matchingRoom = Object.keys(connections).find(room =>
        connections[room].includes(socket.id)
    );

    if (!matchingRoom) return;

    // Save this participant's camera status
    if (!cameraStates[matchingRoom]) {
        cameraStates[matchingRoom] = {};
    }

    cameraStates[matchingRoom][socket.id] = isOn;

    // Send the status only to other participants in this meeting
    connections[matchingRoom].forEach(participantId => {
        if (participantId !== socket.id) {
            io.to(participantId).emit("camera-status", socket.id, isOn);
        }
    });
});

    socket.on("screen-status", (isOn) => {
        const room = Object.keys(connections).find(r => connections[r].includes(socket.id));
        if (!room) return;
        screenStates[room] ??= {};
        if (isOn) screenStates[room][socket.id] = true;
        else delete screenStates[room][socket.id];
        socket.to(connections[room]).emit("screen-status", socket.id, isOn);
    });
        // Receives a chat message from a client, stores it, and broadcasts it
        // to all other clients in the same room.
        socket.on("chat-message", ( data, sender) => {
             
            const [matchingRoom, found] = Object.entries(connections)   //check which room sender is in and send the message to all clients in that room
            .reduce(([room, isFound], [roomKey, roomValue]) => {
                if(!isFound && roomValue.includes(socket.id)){         //check if the sender is in the current room
                    return [roomKey, true];                           /// Found the room — stop searching
                }

                return [room, isFound];                                  //if the sender is not in the current room, return the previous room and isFound value
             }, ["", false]);

             if(found === true){
                if(messages[matchingRoom] === undefined) {
                    messages[matchingRoom] = [];
                }


                // Persist the message so late-joining clients can receive history
                messages[matchingRoom].push({'sender': sender,'data': data, 'socket-id-sender': socket.id}); //store the message in the messages object with the room key and the message data, sender, and socket ID of the sender
                console.log('message stored in room ' + matchingRoom + ': ' + sender + ' sent by : ' + data);

                connections[matchingRoom].forEach(ele => {
                    io.to(ele).emit("chat-message",  sender, data, socket.id) //send the message to all clients in the same room
                })
                }
        });

        // Fired automatically when a client's connection drops.
        // Removes the client from its room and notifies remaining peers.
       
        socket.on("disconnect", () => {
            delete names[socket.id];

            for (const room of Object.keys(connections)) {

                const index = connections[room].indexOf(socket.id);

                if (index === -1) continue;

                // Remove participant
                connections[room].splice(index, 1);

                // Notify remaining participants
                connections[room].forEach(participantId => {
                    io.to(participantId).emit("user-left", socket.id);
                });

                // Remove participant states
                delete cameraStates[room]?.[socket.id];
                delete audioStates[room]?.[socket.id];
                delete screenStates[room]?.[socket.id];

                // Clean empty rooms
                if (connections[room].length === 0) {
                    delete connections[room];
                    delete messages[room];
                    delete cameraStates[room];
                    delete audioStates[room];
                    delete screenStates[room];
                }

                break;
            }

            delete timeOnline[socket.id];
        });
        });

    return io;
}
