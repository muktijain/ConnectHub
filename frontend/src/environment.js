const IsProd = process.env.NODE_ENV === "production";

const serverUrl = IsProd
    ? "https://connecthub-ro5h.onrender.com"
    : "http://localhost:5000";

export default serverUrl;