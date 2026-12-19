import React, {useState, useRef, useEffect, useContext} from 'react'
import styles from "../styles/videoMeet.module.css";
import io from "socket.io-client";
import { Button, IconButton, TextField, Tooltip, Badge } from '@mui/material';
import VideocamIcon from '@mui/icons-material/Videocam';
import VideocamOffIcon from '@mui/icons-material/VideocamOff';
import CallEndIcon  from '@mui/icons-material/CallEnd';
import MicIcon from '@mui/icons-material/Mic';
import MicOffIcon from '@mui/icons-material/MicOff';
import ScreenShareIcon from '@mui/icons-material/ScreenShare';
import StopScreenShareIcon from '@mui/icons-material/StopScreenShare';
import ChatIcon from '@mui/icons-material/Chat';
import SendIcon from '@mui/icons-material/Send';
import PeopleIcon from '@mui/icons-material/People';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import { useNavigate, useLocation  } from 'react-router-dom';
import serverUrl from "../environment";
import { AuthContext } from '../contexts/AuthContext';
import FlipCameraAndroidIcon from '@mui/icons-material/FlipCameraAndroid';


// const serverUrl = process.env.NODE_ENV === "production"
//     ? "https://connecthub.onrender.com"
//     : "http://localhost:5000";

var connections = {};
const isPhone = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
const peerConfigConnecctions = {
  iceServers: [
    {
      urls: "stun:stun.l.google.com:19302",
    },
  ],
};
const ctrl = (off) => ({
  width: 48, height: 48, color: "#fff",
  bgcolor: off ? "#E5484D" : "rgba(255,255,255,0.14)",
  "&:hover": { bgcolor: off ? "#D13A3F" : "rgba(255,255,255,0.24)" }
});
const getRoomCode = () =>
  decodeURIComponent(window.location.pathname.split("/")[1] || "").trim();

export default function VideoMeet() {
    const {addToUserHistory} = useContext(AuthContext);

    var socketRef = useRef();
    let socketIdRef = useRef();

    let localVideoRef = useRef();
    const showModalRef = useRef(false);
    const chatEndRef = useRef(null);

    let [videoAvailable, setVideoAvailable] = useState(true);
    let [audioAvailable, setAudioAvailable] = useState(true);

    let [video, setVideo] = useState(undefined);
    let [audio, setAudio] = useState();
    const [cameraStatus, setCameraStatus] = useState({});
    let [screen, setScreen] = useState();
    const [sharing, setSharing] = useState({});

    const [names, setNames] = useState({});
    let [showModal, setShowModal] = useState(false);

    let [screenAvailable, setScreenAvailable] = useState(false);

    let [messages, setMessages] = useState([]);

    let [message, setMessage] = useState("");

    let [newmessage, setNewMessage] = useState(0);

    let [askForUsername, setAskForUsername] = useState(true);

    let [username, setUsername] = useState("");
    let [copied, setCopied] = useState(false);
    const videoRef = useRef([]);
const [codeCopied, setCodeCopied] = useState(false);
    let [videos, setVideos] = useState([]);
    let [permError, setPermError] = useState("");
    let [joinVideo, setJoinVideo] = useState(true);
    let [joinAudio, setJoinAudio] = useState(true);
    const [audioStatus, setAudioStatus] = useState({});
    let routeTo = useNavigate();
    const [facing, setFacing] = useState("user");
    const micTrackRef = useRef(null);
    const screenStreamRef = useRef(null);
    const audioContextRef = useRef(null);
    const micGainRef = useRef(null);
    const mixedAudioTrackRef = useRef(null);
    const callStartTimeRef = useRef(null);
    const timerIntervalRef = useRef(null);
    const [callDuration, setCallDuration] = useState(0);

    const cols = videos.length <= 1 ? 1 : videos.length <= 4 ? 2 : 3;
    const location = useLocation();
    const presenterId = videos.find((v) => sharing[v.socketId])?.socketId;
    const getPermissions = async () => {
    //   setScreenAvailable(!!navigator.mediaDevices?.getDisplayMedia);
    

    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    setScreenAvailable(!isMobile && !!navigator.mediaDevices?.getDisplayMedia);

        if (!navigator.mediaDevices?.getUserMedia) {
            setVideoAvailable(false);
            setAudioAvailable(false);
            setPermError(
            "Camera and mic need a secure connection (https or localhost).",
            );
        return;
    }

    // 1) ask for both at once, so there is a single popup
    try {
        const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
        });
        window.localStream?.getTracks().forEach((t) => t.stop()); // release the old one
        window.localStream = stream;
        setVideoAvailable(true);
        setAudioAvailable(true);
        setPermError("");
        if (localVideoRef.current) localVideoRef.current.srcObject = stream;
        return;
    } catch (e) {
        console.log("Combined request failed, trying each one:", e);
    }

    // 2) one of them is missing or blocked, so try each separately
    const tracks = [];
    let gotVideo = false,
        gotAudio = false;

    try {
        const v = await navigator.mediaDevices.getUserMedia({ video: true });
        tracks.push(...v.getTracks());
        gotVideo = true;
    } catch (e) {}

    try {
        const a = await navigator.mediaDevices.getUserMedia({ audio: true });
        tracks.push(...a.getTracks());
        gotAudio = true;
    } catch (e) {}

    setVideoAvailable(gotVideo);
    setAudioAvailable(gotAudio);

    if (tracks.length) {
        window.localStream?.getTracks().forEach((t) => t.stop()); // release the old one
        const stream = new MediaStream(tracks);
        window.localStream = stream;
        if (localVideoRef.current) localVideoRef.current.srcObject = stream;
    }

    setPermError(
        !gotVideo && !gotAudio
        ? "Camera and microphone are blocked."
        : !gotVideo
            ? "Camera is blocked."
            : !gotAudio
            ? "Microphone is blocked."
            : "",
    );
    };
    
    const toggleLobbyVideo = () => {
        const next = !joinVideo;
        setJoinVideo(next);
        window.localStream?.getVideoTracks().forEach((t) => (t.enabled = next));
    };

    const toggleLobbyAudio = () => {
        const next = !joinAudio;
        setJoinAudio(next);
        window.localStream?.getAudioTracks().forEach((t) => (t.enabled = next));
    };

    const connect = () => {
        if (!username.trim()) return;
        setAskForUsername(false);
        getMedia();

        console.log("connect, token:", !!localStorage.getItem("token"));

        if (localStorage.getItem("token")) {
            const code = getRoomCode();
            // const code = decodeURIComponent(window.location.pathname.split("/")[1]);
            addToUserHistory(code, location.state?.meetingName)
                .then(() => console.log("History saved:", code))
                .catch((e) => console.log("History error:", e.message));
        }
    };


    let getUserMediaSuccess = (stream) => {
        try { window.localStream.getTracks().forEach(t => t.stop()); } catch (e) { console.log(e); }

        // if camera or mic is off, fill the gap so the peer's old frame doesn't freeze
        const tracks = [...stream.getTracks()];
        if (stream.getVideoTracks().length === 0) tracks.push(black());
        if (stream.getAudioTracks().length === 0) tracks.push(silence());
        const finalStream = new MediaStream(tracks);

        window.localStream = finalStream;
        localVideoRef.current.srcObject = finalStream;
        replaceTrackForPeers(finalStream);
    };

    let silence = () => {
        let ctx = new AudioContext();
        let oscillator = ctx.createOscillator()

        let dst = oscillator.connect(ctx.createMediaStreamDestination());

        oscillator.start();
        ctx.resume();
        return Object.assign(dst.stream.getAudioTracks()[0], {enabled: false});
    }

    let black = ({width = 640, height = 480} = {}) => {
        let canvas = Object.assign(document.createElement("canvas"), {width, height});
        canvas.getContext("2d").fillRect(0, 0, width, height);
        let stream = canvas.captureStream();
        return Object.assign(stream.getVideoTracks()[0], {enabled: false});
    }


    const replaceTrackForPeers = (stream) => {
        for (let id in connections) {
            if (id === socketIdRef.current) continue;

            const senders = connections[id].getSenders();
            stream.getTracks().forEach(newTrack => {
                const sender = senders.find(s => s.track && s.track.kind === newTrack.kind);
                if (sender) {
                    sender.replaceTrack(newTrack);
                } else {
                    connections[id].addTrack(newTrack, stream);
                }
            });
        }
    };

    let getUserMedia = () => {
        if ((video && videoAvailable) || (audio && audioAvailable)) {
            navigator.mediaDevices.getUserMedia({ video : video  && { facingMode: facing }, audio : audio })
            .then((stream) => getUserMediaSuccess(stream)) 
            .then((stream) => {})
            .catch((e) => console.log(e));
        } else {
            try { window.localStream.getTracks().forEach(t => t.stop()); } catch (e) {}
                const blackSilence = new MediaStream([black(), silence()]);
                window.localStream = blackSilence;
                localVideoRef.current.srcObject = blackSilence;
                replaceTrackForPeers(blackSilence);
        }
    }

    const getDisplayMediaSuccess = async (stream) => {
        screenStreamRef.current = stream;

        try {
            // Stop the previous outgoing camera video track
            window.localStream?.getVideoTracks().forEach((track) => {
                track.stop();
            });

            // Get a real microphone track if audio is enabled
            let micTrack = null;

            if (audio && audioAvailable) {
                const micStream = await navigator.mediaDevices.getUserMedia({
                    audio: true
                });

                micTrack = micStream.getAudioTracks()[0];
            }

            micTrackRef.current = micTrack;

            const tabAudioTrack = stream.getAudioTracks()[0] || null;

            // Mix microphone + shared tab audio
            const mixedAudioTrack = await createAudioMixer(
                micTrack,
                tabAudioTrack
            );

            const screenVideoTrack = stream.getVideoTracks()[0];

            const finalStream = new MediaStream([
                screenVideoTrack,
                mixedAudioTrack
            ]);

            window.localStream = finalStream;

            localVideoRef.current.srcObject = finalStream;

            replaceTrackForPeers(finalStream);

            socketRef.current?.emit("screen-status", true);

            screenVideoTrack.onended = () => {
                setScreen(false);
            };

        } catch (error) {
            console.error("Screen sharing audio error:", error);

            stream.getTracks().forEach(track => track.stop());

            if (audioContextRef.current) {
                await audioContextRef.current.close();
            }

            screenStreamRef.current = null;
            micTrackRef.current = null;
            audioContextRef.current = null;
            micGainRef.current = null;
            mixedAudioTrackRef.current = null;

            setScreen(false);
        }
    };
    // let stopScreenShare = async () => {
    //     socketRef.current?.emit("screen-status", false);
    // try { window.localStream.getTracks().forEach(t => t.stop()); } catch (e) {}

    // try {
    //      const camStream = (video || audio)
    //         ? await navigator.mediaDevices.getUserMedia({ video, audio })
    //         : new MediaStream();

    //     const tracks = [...camStream.getTracks()];
    //     if (camStream.getVideoTracks().length === 0) tracks.push(black());
    //     if (camStream.getAudioTracks().length === 0) tracks.push(silence());
    //     const finalStream = new MediaStream(tracks);
    //     window.localStream = finalStream;
    //     localVideoRef.current.srcObject = finalStream;
    //     replaceTrackForPeers(finalStream);
    // } catch (e) {
    //     // no camera: send black + silence
    //     const blackSilence = new MediaStream([black(), silence()]);
    //     window.localStream = blackSilence;
    //     localVideoRef.current.srcObject = blackSilence;
    //     replaceTrackForPeers(blackSilence);
    // }
    // };
    const stopScreenShare = async () => {
    socketRef.current?.emit("screen-status", false);

    // Stop outgoing stream
    window.localStream?.getTracks().forEach(track => track.stop());

    // Close audio mixer
    if (audioContextRef.current) {
        await audioContextRef.current.close();
    }

    // Stop original microphone
    micTrackRef.current?.stop();

    // Stop screen and tab audio capture
    screenStreamRef.current?.getTracks().forEach(track => {
        track.stop();
    });

    // Clear references
    micTrackRef.current = null;
    screenStreamRef.current = null;
    audioContextRef.current = null;
    micGainRef.current = null;
    mixedAudioTrackRef.current = null;

    try {
        const camStream = (video || audio)
            ? await navigator.mediaDevices.getUserMedia({
                video: video ? { facingMode: facing } : false,
                audio: audio
            })
            : new MediaStream();

        const tracks = [...camStream.getTracks()];

        if (!camStream.getVideoTracks().length) {
            tracks.push(black());
        }

        if (!camStream.getAudioTracks().length) {
            tracks.push(silence());
        }

        const finalStream = new MediaStream(tracks);

        window.localStream = finalStream;
        localVideoRef.current.srcObject = finalStream;

        replaceTrackForPeers(finalStream);

    } catch (error) {
        console.error("Could not restore camera/mic:", error);

        const fallbackStream = new MediaStream([
            black(),
            silence()
        ]);

        window.localStream = fallbackStream;
        localVideoRef.current.srcObject = fallbackStream;

        replaceTrackForPeers(fallbackStream);
    }
};
    const flipCamera = async () => {
        const next = facing === "user" ? "environment" : "user";
        const old = window.localStream.getVideoTracks()[0];
        old.stop(); // kai phones ek time pe ek hi camera chalate hain

        const open = async (mode) =>
            (await navigator.mediaDevices.getUserMedia({ video: { facingMode: mode } }))
                .getVideoTracks()[0];

    let track;
    try {
        track = await open(next);
        setFacing(next);
    } catch (e) {
        console.log(e);
        track = await open(facing); // fail hua to purana camera wapas
    }

        window.localStream.removeTrack(old);
        window.localStream.addTrack(track);
        localVideoRef.current.srcObject = window.localStream;
        replaceTrackForPeers(window.localStream);
    };
 
    const formatDuration = (seconds) => {
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;

        return [hrs, mins, secs]
            .map((value) => String(value).padStart(2, "0"))
            .join(":");
    };
const copyCode = async () => {
    try {
        await navigator.clipboard.writeText(getRoomCode());
        setCodeCopied(true);
        setTimeout(() => setCodeCopied(false), 2000);
    } catch (e) { console.log(e); }
};
    useEffect(() => {
        getPermissions();
        return () => window.localStream?.getTracks().forEach((t) => t.stop());
    }, []);
    useEffect(() => {
        if (askForUsername) return;           // still in lobby

        callStartTimeRef.current = Date.now();
        setCallDuration(0);

        timerIntervalRef.current = setInterval(() => {
            setCallDuration(
            Math.floor((Date.now() - callStartTimeRef.current) / 1000)
            );
        }, 1000);

        return () => {
            clearInterval(timerIntervalRef.current);
            timerIntervalRef.current = null;
            callStartTimeRef.current = null;
        };
        }, [askForUsername]);

    useEffect(() => {
         if (screen) return; 
        if (video !== undefined || audio !== undefined) {
            getUserMedia();
        }
    }, [video, audio]);



    const gotMessageFromServer = (fromId, message) => {
        var signal = JSON.parse(message);
        if(fromId !== socketIdRef.current) {
            if(signal.sdp) {
                connections[fromId].setRemoteDescription(new RTCSessionDescription(signal.sdp)).then(() => {
                    if(signal.sdp.type === "offer") {
                        connections[fromId].createAnswer().then((description) => {
                            connections[fromId].setLocalDescription(description).then(() => {
                                socketRef.current.emit("signal", fromId, JSON.stringify({"sdp": connections[fromId].localDescription}));
                            })
                            .catch(e => console.log(e ));
                        });
                       
                    }

                });
            }
            if(signal.ice){
                connections[fromId].addIceCandidate(new RTCIceCandidate(signal.ice)).catch(e => console.log(e));
            }
        }
    }
const createAudioMixer = async (micTrack, tabTrack) => {
    const audioContext = new AudioContext();

    await audioContext.resume();

    const destination = audioContext.createMediaStreamDestination();

    let micGain = null;

    // Microphone
    if (micTrack) {
        const micSource = audioContext.createMediaStreamSource(
            new MediaStream([micTrack])
        );

        micGain = audioContext.createGain();

        micGain.gain.value = audio ? 1 : 0;

        micSource.connect(micGain);
        micGain.connect(destination);
    }

    // Shared browser tab audio
    if (tabTrack) {
        const tabSource = audioContext.createMediaStreamSource(
            new MediaStream([tabTrack])
        );

        const tabGain = audioContext.createGain();

        tabGain.gain.value = 1;

        tabSource.connect(tabGain);
        tabGain.connect(destination);
    }

    audioContextRef.current = audioContext;
    micGainRef.current = micGain;

    const mixedTrack = destination.stream.getAudioTracks()[0];

    mixedAudioTrackRef.current = mixedTrack;

    return mixedTrack;
};

    const connectToSocket = () => {
      socketRef.current = io.connect(serverUrl, { secure: false });
      socketRef.current.on("camera-status", (id, isOn) => {
        setCameraStatus((prev) => ({
          ...prev,
          [id]: isOn,
        }));
      });
      socketRef.current.on("screen-status", (id, isOn) =>
        setSharing((prev) => ({ ...prev, [id]: isOn })));
      socketRef.current.on("signal", gotMessageFromServer);
    socketRef.current.on("audio-status", (id, isOn) => {
        setAudioStatus(prev => ({
            ...prev,
            [id]: isOn
        }));
    });
      socketRef.current.on("chat-message", addMessage);
      socketRef.current.on("connect", () => {
socketIdRef.current = socketRef.current.id;
socketRef.current.emit("join_call", getRoomCode(), username);
        // socketRef.current.emit("join_call", window.location.href, username);
        // socketIdRef.current = socketRef.current.id;
        socketRef.current.emit("camera-status", videoAvailable && joinVideo);
        socketRef.current.emit("audio-status",audioAvailable && joinAudio);
        socketRef.current.on("user-left", (id) => {
          try {
            connections[id]?.close();
          } catch (e) {}
          delete connections[id];
          setVideos((videos) =>
            videos.filter((video) => video.socketId !== id),
          );
        });

        socketRef.current.on("user-joined", (id, clients, roomNames) => {
          setNames((prev) => ({ ...prev, ...roomNames }));

          clients.forEach((socketListId) => {
            if (socketListId === socketIdRef.current) return;
            if (connections[socketListId]) return;
            connections[socketListId] = new RTCPeerConnection(
              peerConfigConnecctions,
            );

            //protocol for exchanging ICE candidates between clients to establish a peer-to-peer connection
            connections[socketListId].onicecandidate = function (event) {
              if (event.candidate !== null) {
                socketRef.current.emit(
                  "signal",
                  socketListId,
                  JSON.stringify({ ice: event.candidate }),
                );
              }
            };
            connections[socketListId].ontrack = (event) => {
              const stream = event.streams[0];
              if (!stream) return;

              setVideos((prev) => {
                const exists = prev.some((v) => v.socketId === socketListId);
                const updated = exists
                  ? prev.map((v) =>
                      v.socketId === socketListId ? { ...v, stream } : v,
                    )
                  : [...prev, { socketId: socketListId, stream }];
                videoRef.current = updated;
                return updated;
              });
            };

            if (
              window.localStream !== undefined &&
              window.localStream !== null
            ) {
              // connections[socketListId].addStream(window.localStream);
              window.localStream.getTracks().forEach((track) => {
                connections[socketListId].addTrack(track, window.localStream);
              });
            } else {
              console.log("CREATING LOCAL STREAM");
              let blackSilence = (...args) =>
                new MediaStream([black(...args), silence()]);
              window.localStream = blackSilence();
              // connections[socketListId].addStream(window.localStream);
              window.localStream.getTracks().forEach((track) => {
                connections[socketListId].addTrack(track, window.localStream);
              });
            }
          });

          if (id === socketIdRef.current) {
            for (let id2 in connections) {
              if (id2 === socketIdRef.current) continue;
              connections[id2].createOffer().then((description) => {
                connections[id2]
                  .setLocalDescription(description)
                  .then(() => {
                    socketRef.current.emit(
                      "signal",
                      id2,
                      JSON.stringify({
                        sdp: connections[id2].localDescription,
                      }),
                    );
                  })
                  .catch((e) => console.log(e));
              });
            }
          }
        });
      });
    };
    


    let getMedia = () => {
        setVideo(videoAvailable && joinVideo);
        setAudio(audioAvailable && joinAudio);
        connectToSocket();
    }

    let handleVideo = () => {
        const next = !video;
        setVideo(next);
         socketRef.current?.emit("camera-status", next);
    }

    // let handleAudio = async () => {
    //     const next = !audio;
    //     setAudio(next);
    //     if (!screen) return;   // normal call: your existing code handles it

    //     // while sharing: swap in a real mic (unmute) or silence (mute)
    //     const track = next
    //         ? (await navigator.mediaDevices.getUserMedia({ audio: true })).getAudioTracks()[0]
    //         : silence();
    //     const old = window.localStream.getAudioTracks()[0];
    //     old.stop();
    //     window.localStream.removeTrack(old);
    //     window.localStream.addTrack(track);
    //     replaceTrackForPeers(window.localStream);
    // };

const handleAudio = () => {
    const next = !audio;

    setAudio(next);

    // Inform other participants
    socketRef.current?.emit("audio-status", next);

    if (screen) {
        // Mute/unmute only microphone.
        // Shared tab audio continues playing.
        if (micGainRef.current) {
            micGainRef.current.gain.value = next ? 1 : 0;
        }

        return;
    }
};

    let handleScreen = () => {
        setScreen(!screen)
    }

    let sendMessage = () => {
        if (!message.trim()) return;
        socketRef.current.emit("chat-message", message, username);
        setMessage("");
    }
    let addMessage = (sender, data, socketIdSender) => {
        setMessages((prev) => [...prev, { sender, data, mine: socketIdSender === socketIdRef.current }]);

        if (socketIdSender !== socketIdRef.current && !showModalRef.current) {
            setNewMessage((prev) => prev + 1);
        }
    }

    const handleEndCall = async () => {
        // Save final meeting duration before ending the call
    if (localStorage.getItem("token")) {
        const durationInSeconds = callStartTimeRef.current
        ? Math.floor((Date.now() - callStartTimeRef.current) / 1000)
        : 0;

        const code = getRoomCode();
        try {
            await addToUserHistory(
                code,
                location.state?.meetingName || "Untitled meeting",
                durationInSeconds
            );

            console.log("Meeting duration saved:", durationInSeconds);
        } catch (error) {
            console.error("Could not save meeting duration:", error);
        }
    }


        try {
     
            // Stop tracks in the current outgoing stream
            localVideoRef.current?.srcObject
                ?.getTracks()
                .forEach((track) => track.stop());

            // Stop original microphone track
            micTrackRef.current?.stop();

            // Stop original screen and tab-audio tracks
            screenStreamRef.current
                ?.getTracks()
                .forEach((track) => track.stop());

            // Close audio mixer
            if (audioContextRef.current) {
                await audioContextRef.current.close();
            }

        } catch (e) {
            console.error("Error stopping media tracks:", e);
        } finally {
            // Clear mixer references
            micTrackRef.current = null;
            screenStreamRef.current = null;
            audioContextRef.current = null;
            micGainRef.current = null;
            mixedAudioTrackRef.current = null;
            if (timerIntervalRef.current) {
                clearInterval(timerIntervalRef.current);
                timerIntervalRef.current = null;
            }   
            // Disconnect socket
            try {
                socketRef.current?.disconnect();
            } catch (e) {
                console.error("Socket disconnect error:", e);
            }

            // Close peer connections
            Object.values(connections).forEach((connection) => {
                try {
                    connection.close();
                } catch (e) {
                    console.error(e);
                }
            });

            connections = {};
            videoRef.current = [];
            window.localStream = null;

            // Navigate
            if (localStorage.getItem("token")) {
                routeTo("/home");
            } else {
                routeTo("/");
            }
        }
    };

    const copyLink = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (e) {
            console.log(e);
        }
    };
  

    let getDisplayMedia = () => {
        if (screen) {
            if(navigator.mediaDevices.getDisplayMedia) {
                navigator.mediaDevices.getDisplayMedia({ video: true , audio: true })
                // socketRef.current?.emit("screen-status", false);
                .then(getDisplayMediaSuccess)
                .then((stream) => {})
            .catch((e) => {console.log(e); 
            setScreen(false);});
            }
        }
    }

    useEffect(() => {
        if (screen === undefined) return;
        if (screen) {
            getDisplayMedia();
        } else{
            stopScreenShare();
        }
    }, [screen]);

    useEffect(() => {
        showModalRef.current = showModal;
        if (showModal) setNewMessage(0);   // clear the badge when chat opens
    }, [showModal]);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, showModal]);


  return (
    <div>
        {askForUsername === true ? 
        <div className={styles.lobby}>
             <a href="/" className={styles.lobbyLogo}>
        <img src="../../connectHub.png" alt="ConnectHub" />
    </a>
            <div className={styles.lobbyPreview}>
    <video ref={localVideoRef} autoPlay muted playsInline />

    {(!videoAvailable || !joinVideo) && (
        <div className={styles.previewOff}>
            {!videoAvailable ? "Camera is off or blocked" : "Camera is off"}
        </div>
    )}

    <div className={styles.previewControls}>
        <IconButton
            aria-label={joinVideo ? "Turn off camera" : "Turn on camera"}
            sx={ctrl(!joinVideo || !videoAvailable)}
            onClick={videoAvailable ? toggleLobbyVideo : getPermissions}
        >
            {joinVideo && videoAvailable ? <VideocamIcon /> : <VideocamOffIcon />}
        </IconButton>

        <IconButton
            aria-label={joinAudio ? "Mute microphone" : "Unmute microphone"}
            sx={ctrl(!joinAudio || !audioAvailable)}
            onClick={audioAvailable ? toggleLobbyAudio : getPermissions}
        >
            {joinAudio && audioAvailable ? <MicIcon /> : <MicOffIcon />}
        </IconButton>
    </div>
</div>

            <div className={styles.lobbyForm}>
                <h1>Ready to join?</h1>
                <p>Check your camera, then enter a name others will see.</p>

                {permError && (
                    <div className={styles.permHelp}>
                        <p>{permError}</p>
                        <p>Click the lock icon in the address bar, allow Camera and Microphone, then try again.</p>
                        <Button size="small" variant="outlined" onClick={getPermissions} sx={{ textTransform: "none" }}>
                            Allow camera and mic
                        </Button>
                    </div>
                )}
                <TextField
                label="Your name" fullWidth autoFocus value={username}
                onChange={(e) => setUsername(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && username.trim() && connect()}
                />
                <Button variant="contained" size="large" fullWidth
                disabled={!username.trim()} onClick={connect}
                sx={{ mt: 2, py: 1.4, borderRadius: 3, textTransform: "none", fontWeight: 600 }}>
                Join meeting
                </Button>
            </div>
            </div> :
         <div className={styles.meetVideoContainer}>
        <div className={styles.topBar}>
    <img src="../../connectHub.png" alt="ConnectHub" className={styles.roomLogo} />

    <span className={styles.pill} title="Participants">
        <PeopleIcon sx={{ fontSize: 16 }} />
        {videos.length + 1}
        <span className={styles.pillLabel}>in meeting</span>
    </span>

    <span className={`${styles.pill} ${styles.timer}`} title="Call duration">
        <span className={styles.liveDot} />
        {formatDuration(callDuration)}
    </span>

    <button type="button" className={styles.pill} onClick={copyCode} title="Copy meeting code">
        <span className={styles.pillLabel}>Code</span>
        <span className={styles.codeText}>{getRoomCode()}</span>
        <ContentCopyIcon sx={{ fontSize: 14 }} />
        {codeCopied && <span className={styles.pillToast}>Copied</span>}
    </button>

    <button type="button" className={styles.pill} onClick={copyLink} title="Copy invite link">
        <ContentCopyIcon sx={{ fontSize: 14 }} />
        {copied ? "Copied!" : "Copy link"}
    </button>
</div>
            {showModal ? <div className={styles.chatRoom}>
                <div className={styles.chatContainer}>
                    <h2 className={styles.chatTitle}>Chat</h2>
                    <hr/>
                    <div className={styles.chatingDisplay}>
                    {messages.length > 0 ? messages.map((item, index) => (
                        <div key={index} className={`${styles.msg} ${item.mine ? styles.mine : ""}`}>
                        {!item.mine && <span className={styles.sender}>{item.sender}</span>}
                        <p>{item.data}</p>
                    </div>
                )) : <p className={styles.noMessages}>No messages yet.</p>}
                <div ref={chatEndRef} />
            </div>

                    <div className={styles.chattingArea}>
                      <TextField
                    value={message} onChange={(e) => setMessage(e.target.value)}
                    fullWidth size="small" placeholder="Type a message…"
                    onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                />
                <IconButton onClick={sendMessage} disabled={!message.trim()} color="primary">
                    <SendIcon />
                </IconButton>

                    </div>
                </div>

            </div> : <></>}

            {/* <div className={styles.buttonContainer}>
               
                <IconButton style={{color: "white"}} onClick={handleVideo}>
                    {(video === true) ? <VideocamIcon /> : <VideocamOffIcon />}
                </IconButton>

                <IconButton style={{color: "red"}} onClick={handleEndCall}>
                   <CallEndIcon />
                </IconButton>

                <IconButton style={{color: "white"}} onClick={handleAudio}>
                    {(audio === true) ? <MicIcon/> : <MicOffIcon/>}
                </IconButton>

                {screenAvailable === true ?
                <IconButton style={{color: "white"}} onClick={handleScreen} >
                      {screen ? <StopScreenShareIcon /> : <ScreenShareIcon />}
                </IconButton> : <> </>}

                <Badge badgeContent={newmessage} max={999} color="error">
                    <IconButton onClick={() => setShowModal(!showModal)} style={{color: "white"}} >
                        <ChatIcon />
                    </IconButton>
                </Badge>

            </div> */}
<div className={styles.buttonContainer}>
    <Tooltip title={video ? "Turn off camera" : "Turn on camera"}>
        <IconButton sx={ctrl(!video)} onClick={handleVideo}>
            {video ? <VideocamIcon /> : <VideocamOffIcon />}
        </IconButton>
    </Tooltip>

    <Tooltip title={audio ? "Mute" : "Unmute"}>
        <IconButton sx={ctrl(!audio)} onClick={handleAudio}>
            {audio ? <MicIcon /> : <MicOffIcon />}
        </IconButton>
    </Tooltip>

    {isPhone && video && (
    <Tooltip title="Flip camera">
        <IconButton sx={ctrl(false)} onClick={flipCamera}>
            <FlipCameraAndroidIcon />
        </IconButton>
    </Tooltip>
)}

    {screenAvailable && (
        <Tooltip title={screen ? "Stop sharing" : "Share screen"}>
            <IconButton
                sx={{ ...ctrl(false), bgcolor: screen ? "#3478F6" : "rgba(255,255,255,0.14)" }}
                onClick={handleScreen}
            >
                {screen ? <StopScreenShareIcon /> : <ScreenShareIcon />}
            </IconButton>
        </Tooltip>
    )}

    <Badge badgeContent={newmessage} max={99} color="error">
        <Tooltip title="Chat">
            <IconButton sx={ctrl(false)} onClick={() => setShowModal(!showModal)}>
                <ChatIcon />
            </IconButton>
        </Tooltip>
    </Badge>

    <Tooltip title="Leave meeting">
        <IconButton sx={{ ...ctrl(true), width: 56, borderRadius: 999 }} onClick={handleEndCall}>
            <CallEndIcon />
        </IconButton>
    </Tooltip>
</div>
            
            
<div className={`${styles.conferenceView} ${presenterId ? styles.presenting : ""}`} style={presenterId ? undefined :{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
    {videos.length === 0 && (
        <div className={styles.waiting}>
            <h3>Waiting for others to join…</h3>
            <div>
                <Button variant="outlined" onClick={copyLink}
                    sx={{ color: "#fff", borderColor: "rgba(255,255,255,0.4)", textTransform: "none" }}>
                    {copied ? "Copied!" : "Copy meeting link"}
                </Button>
            </div>
        </div>
    )}
    {videos.map((v) => (
        <div  key={v.socketId} className={`${styles.tile} ${v.socketId === presenterId ? styles.shared : ""}`}
    onClick={(e) => v.socketId === presenterId && e.currentTarget.requestFullscreen?.()}>
            <video
                data-socket={v.socketId} autoPlay playsInline
                ref={(ref) => {
                    if (ref && v.stream && ref.srcObject !== v.stream) ref.srcObject = v.stream;
                }}
            />
            {cameraStatus[v.socketId] === false && !sharing[v.socketId] &&(
            <div className={styles.remoteCameraOff}>
                <AccountCircleIcon />
            </div>
        )}
         <div className={styles.tileInfo}>
        <span className={styles.tileName}>
            {names[v.socketId] || "Guest"}
        </span>

    {audioStatus[v.socketId] === false && (
        <div className={styles.mutedIndicator}>
            <MicOffIcon />
        </div>
    )}
</div>
        </div>
    ))}
</div>
<div className={styles.localVideoWrapper}>
<video
    className={`${styles.meetUserVideo} ${screen  || facing === "environment"? styles.noMirror : ""}`}
    ref={localVideoRef} autoPlay muted playsInline
/>
  {video === false && !screen && (
        <div className={styles.cameraOffAvatar}>
            <AccountCircleIcon />
        </div>
    )}
     <span className={styles.tileName}>{username} (You)</span>
    </div>
        </div>
        }
    </div>
  )
}
