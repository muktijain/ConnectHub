import { createContext, useState }from "react";
import  axios from "axios";
import httpStatus from "http-status-codes";
import { useNavigate } from "react-router-dom";
import serverUrl from "../environment";


export const AuthContext = createContext({});

const client = axios.create({
    baseURL: `${serverUrl}/api/v1/users`,
});

// Turns any axios failure into one Error that carries status + field
const toError = (error, fallback) => {
  const err = new Error(
    error.response?.data?.message ||
      (error.request ? "Can't reach the server. Check your connection." : fallback)
  );
  err.status = error.response?.status;
  err.field = error.response?.data?.field;
  return err;
};
export const AuthProvider = ({ children }) => {

    // const authContext = useContext(authContext);

    const [userData, setUserData] = useState({});
    // const [fieldErrors, setFieldErrors] = React.useState({});
    const router = useNavigate();

    const handleRegister = async (username, email, password) => {
        try {
            let request = await client.post("/register", {
                username: username,
                email: email,
                password: password,
            })
            if(request.status === httpStatus.CREATED) {
                return request.data.message;
            }
            if(request.status === httpStatus.CONFLICT) {
                throw new Error("User already exists");
            }
        } catch (error) {
            throw toError(error, "Registration failed");
        }
    }

    const handleLogin = async (username, password) => {
        try {
            let request = await client.post("/login", {
                username: username,
                password: password,
            });
            if(request.status === httpStatus.OK) {
                localStorage.setItem("token", request.data.token);
                router("/home");
            }
            if(request.status === httpStatus.UNAUTHORIZED) {
                throw new Error("Invalid credentials");
            }
        } catch (error) {
             throw toError(error, "Login failed");
        }
    };

    const addToUserHistory = async (meetingCode, meetingName, duration) => {
        try {
            let request = await client.post("/add_to_activity", {
                token: localStorage.getItem("token"),
                meeting_code: meetingCode,
                meeting_name: meetingName,
                duration: duration
            });
            return request
        } catch (error) {
            throw toError(error, "Failed to add to user history");
        }
    }

    const getHistoryOfUser = async () => {
        try {
            let request = await client.get("/get_all_activity", {
                params: {
                    token: localStorage.getItem("token"),
                },
            });
            if(request.status === httpStatus.OK) {
                return request.data.meetings;
            }
        } catch (error) {
            throw toError(error, "Failed to fetch user history");
        }
    };
    const createMeeting = async () => {
        try {
            const res = await client.post("/create_meeting", {
                token: localStorage.getItem("token"),
            });
            return res.data.meetingCode;
        } catch (error) {
            throw toError(error, "Could not create meeting");
        }
    };
    const data = {
     userData, setUserData,addToUserHistory, handleRegister, handleLogin, getHistoryOfUser, createMeeting
    }

    return (
        <AuthContext.Provider value={data}>
            {children}
        </AuthContext.Provider>
    )

}