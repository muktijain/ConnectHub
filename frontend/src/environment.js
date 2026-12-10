const IsProd = process.env.NODE_ENV === "production";

const serverUrl = IsProd
    ?  "https://connecthub-5-yv40.onrender.com/"
    : "http://localhost:5000";

export default serverUrl;