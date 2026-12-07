import withAuth from '../utils/withAuth';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import Navbar from "../components/navbar";
import "../App.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faVideo,
  faArrowRight,
  faLock,
  faCircle,
  faUsers,
  faUserPlus
} from "@fortawesome/free-solid-svg-icons";
import { useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';
function Home() {

    let navigate = useNavigate();
    const {addToUserHistory} = useContext(AuthContext);
    const [meetingCode, setMeetingCode] = useState("");
    let handleJoinVideoCall = async() => {
        await addToUserHistory(meetingCode);
        navigate(`/${meetingCode}`);
    }

    return (
        <>
        <Navbar />

        <div className="home">
            <div className="home-content">
            {/* <img
                src="../../connectHub.png"
                alt="ConnectHub"
                className="home-logo"
            /> */}

            <div className="home-badge">
                <FontAwesomeIcon icon={faCircle} className="status-dot" />
                Your space to connect
            </div>

            <h1>
                Meetings made <span>simple.</span>
            </h1>

            <p>
                Connect with your team, friends, and colleagues.
                Enter your meeting code and join the conversation.
            </p>

            <div className="join-box">
                <input
                type="text"
                placeholder="Enter Meeting Code"
                value={meetingCode}
                onChange={(e) => setMeetingCode(e.target.value)}
                />

                <button onClick={handleJoinVideoCall}>
                Join Meeting
                <FontAwesomeIcon icon={faArrowRight} />
                </button>
            </div>

            <div className="home-note">
                <FontAwesomeIcon icon={faLock} />
                Secure connections. Seamless conversations.
            </div>

            </div>

            <div className="home-illustration">
            <div className="illustration-circle">

                <div className="video-card">

                <FontAwesomeIcon
                    icon={faVideo}
                    className="video-icon"
                />

                <h3>You're one click away!</h3>
                <p>Great conversations start here.</p>

                <div className="video-people">
                    <FontAwesomeIcon icon={faUsers} />
                    <FontAwesomeIcon icon={faUserPlus} />
                </div>

                <div className="call-status">
                    <FontAwesomeIcon icon={faCircle} />
                    Ready to connect
                </div>

                </div>
            </div>
            </div>
        </div>
        </>
    );
}

export default withAuth(Home);