import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faClock,
  faVideo,
  faCopy,
  faCheck,
  faClockRotateLeft
} from "@fortawesome/free-solid-svg-icons";
import withAuth from "../utils/withAuth";
import Navbar from "../components/navbar";
import { AuthContext } from "../contexts/AuthContext";
import "../styles/history.css";


function History() {
  const { getHistoryOfUser } = useContext(AuthContext);
  const [meetings, setMeetings] = useState([]);
  const [status, setStatus] = useState("loading"); 
    const [errorMsg, setErrorMsg] = useState("");
  const [copied, setCopied] = useState(null);
  const routeTo = useNavigate();

  useEffect(()=>{
    const fetchHistory = async() => {
        try {
            const history = await getHistoryOfUser();
          setMeetings(history);
          setStatus("ready");
        } catch (error) {
          setErrorMsg(error?.message || "Failed to load history");
          setStatus("error");
        }
    }
    fetchHistory();
    }, [getHistoryOfUser]);

const formatDate = (dateString) => {
  const date = new Date(dateString);

  if (isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleDateString("en-GB");
};

const formatTime = (dateString) => {
  const date = new Date(dateString);

  if (isNaN(date.getTime())) return "Time unavailable";

  return date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true
  });
};

   const formatDuration = (seconds) => {
  const total = Number(seconds) || 0;

  const hr = Math.floor(total / 3600);
  const min = Math.floor((total % 3600) / 60);
  const sec = total % 60;

  if (hr) return `${hr}h ${min}min`;
  if (min) return `${min}min ${sec}sec`;
  return `${sec}sec`;
};
const sortedMeetings = [...meetings].sort(
  (a, b) => new Date(b.date) - new Date(a.date)
);
 const copyCode = async (id, code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(id);
      setTimeout(() => setCopied(null), 1500);
    } catch {
     
    }
  };

  return (
    <>
      <Navbar />
      <main className="history">
        <header className="history-header">
          <FontAwesomeIcon icon={faClockRotateLeft} className="history-header-icon" />
          <div>
            <h1>Meeting history</h1>
            <p>Meetings you have joined, newest first.</p>
          </div>
        </header>

        {status === "loading" && (
          <ul className="history-list" aria-busy="true">
            {[1, 2, 3].map((n) => (
              <li key={n} className="history-item history-skeleton" />
            ))}
          </ul>
        )}

        {status === "error" && (
          <div className="history-state" role="alert">
            <h2>Couldn't load your history</h2>
            <p>{errorMsg}</p>
            <button className="history-btn" onClick={() => window.location.reload()}>
              Try again
            </button>
          </div>
        )}

        {status === "ready" && meetings.length === 0 && (
          <div className="history-state">
            <FontAwesomeIcon icon={faVideo} className="history-state-icon" />
            <h2>No meetings yet</h2>
            <p>Join a meeting with a code and it will show up here.</p>
            <button className="history-btn" onClick={() => routeTo("/home")}>
              Join a meeting
            </button>
          </div>
        )}

        {status === "ready" && meetings.length > 0 && (
          <ul className="history-list">
            {sortedMeetings.map((m) => (
              <li key={m._id} className="history-item">
                <div className="history-item-main">
                  <span className="history-name">{m.meetingName || "Untitled meeting"}</span>
                  <span className="history-code">{m.meetingCode}</span>
                  {/* <span className="history-date-time"></span> */}
                     {formatDuration(m.duration) && (
                      <span className="history-duration">
                        <FontAwesomeIcon icon={faClock} />
                        {formatDuration(m.duration)}
                      </span>
                    )}
                </div>
                <div className="history-actions">
                    <div className="history-date-time">
                        <span className="history-date">{formatDate(m.date)}</span>
                        <span className="history-time">{formatTime(m.date)}</span>
                    </div>
                    
                  <button
                    className="history-icon-btn"
                    onClick={() => copyCode(m._id, m.meetingCode)}
                    aria-label={`Copy meeting code ${m.meetingCode}`}
                    title="Copy code"
                  >
                    <FontAwesomeIcon icon={copied === m._id ? faCheck : faCopy} />
                  </button>
                  
                  {/* <button
                    className="history-btn"
                    onClick={() => routeTo(`/${m.meetingCode}`)}
                  >
                    Rejoin
                    <FontAwesomeIcon icon={faArrowRight} />
                  </button> */}
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}

export default withAuth(History);