import * as React from "react";
import {
  Avatar, Box, Button, CssBaseline, Grid, IconButton, InputAdornment,
  LinearProgress, Alert, Snackbar, TextField, Typography
} from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import PersonOutlineRounded from "@mui/icons-material/PersonOutlineRounded";
import MailOutlineRounded from "@mui/icons-material/MailOutlineRounded";
import LockOutlined from "@mui/icons-material/LockOutlined";
import MicRounded from "@mui/icons-material/MicRounded";
import MicOffRounded from "@mui/icons-material/MicOffRounded";
import VideocamRounded from "@mui/icons-material/VideocamRounded";
import ScreenShareRounded from "@mui/icons-material/ScreenShareRounded";
import CallEndRounded from "@mui/icons-material/CallEndRounded";
import { AuthContext } from "../contexts/AuthContext";
import VisibilityOutlined from "@mui/icons-material/VisibilityOutlined";
import VisibilityOffOutlined from "@mui/icons-material/VisibilityOffOutlined";

const BRAND = "#3478F6";
const INK = "#14233C";

const theme = createTheme({
  palette: { primary: { main: BRAND }, text: { primary: INK, secondary: "#5B6B82" } },
  shape: { borderRadius: 12 },
  typography: { fontFamily: "'Inter', 'Roboto', sans-serif" },
  components: {
     MuiCssBaseline: {
      styleOverrides: {
        "input::-ms-reveal": { display: "none" }
      }
    },
    MuiButton: {
      styleOverrides: {
        root: { textTransform: "none", fontWeight: 600, boxShadow: "none" }
      }
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: "#fff",
          "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: BRAND },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderWidth: 2 }
        },
        notchedOutline: { borderColor: "#D9E1EE" }
      }
    }
  }
});

/* ---------- Meeting preview (left panel) ---------- */

const PEOPLE = [
  { name: "Aisha", bg: "linear-gradient(135deg,#7C5CFF,#4B8BFF)", speaking: true },
  { name: "Marco", bg: "linear-gradient(135deg,#FF8A5C,#FF5C8A)" },
  { name: "Priya", bg: "linear-gradient(135deg,#22C3A6,#2D8CFF)" },
  { name: "Dev", bg: "linear-gradient(135deg,#F5B83D,#F0745A)", muted: true }
];

function Tile({ name, bg, speaking, muted }) {
  return (
    <Box
      className={speaking ? "tile-speaking" : undefined}
      sx={{
        position: "relative", aspectRatio: "4 / 3", borderRadius: 3, background: bg,
        display: "grid", placeItems: "center", overflow: "hidden",
        outline: speaking ? "2px solid #4ADE80" : "2px solid transparent",
        outlineOffset: 2
      }}
    >
      <Avatar sx={{ width: 56, height: 56, bgcolor: "rgba(255,255,255,0.25)", fontWeight: 700 }}>
        {name[0]}
      </Avatar>
      <Box
        sx={{
          position: "absolute", left: 8, bottom: 8, display: "flex", alignItems: "center", gap: 0.5,
          px: 1, py: 0.25, borderRadius: 2, bgcolor: "rgba(10,20,40,0.55)", color: "#fff", fontSize: 12
        }}
      >
        {muted && <MicOffRounded sx={{ fontSize: 14 }} />}
        {name}
      </Box>
    </Box>
  );
}
function Logo({ height = 50, sx }) {
  return (
    <Box
      component="img"
      src="../../connectHub.png"
      alt="ConnectHub"
      draggable={false}
      sx={{
        display: "block",
        height,
        width: "auto",
        maxWidth: "100%",
        objectFit: "contain",
        objectPosition: "left center",
        userSelect: "none",
        ...sx
      }}
    />
  );
}

function MeetingPreview() {
  const ctrl = { width: 40, height: 40, bgcolor: "rgba(255,255,255,0.14)", color: "#fff" };
  return (
    <Box
      className="auth-float"
      aria-hidden="true"
      sx={{
        width: "100%", maxWidth: 460, p: 2, borderRadius: 4,
        bgcolor: "rgba(8,16,34,0.55)", border: "1px solid rgba(255,255,255,0.12)"
      }}
    >
      <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1.5 }}>
        {PEOPLE.map((p) => <Tile key={p.name} {...p} />)}
      </Box>
      <Box sx={{ display: "flex", justifyContent: "center", gap: 1.5, mt: 2 }}>
        <IconButton tabIndex={-1} sx={ctrl}><MicRounded fontSize="small" /></IconButton>
        <IconButton tabIndex={-1} sx={ctrl}><VideocamRounded fontSize="small" /></IconButton>
        <IconButton tabIndex={-1} sx={ctrl}><ScreenShareRounded fontSize="small" /></IconButton>
        <IconButton tabIndex={-1} sx={{ ...ctrl, bgcolor: "#E5484D" }}><CallEndRounded fontSize="small" /></IconButton>
      </Box>
    </Box>
  );
}

/* ---------- Helpers ---------- */

function passwordStrength(pw) {
  const colors = ["#E5484D", "#F5A524", "#3FB26B", "#1F9D55"];
  const labels = ["Weak", "Fair", "Good", "Strong"];

  if (pw.length < 8) {
    return { score: 0, label: pw ? labels[0] : "", color: colors[0] };
  }

  let score = 1;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;

  return { score, label: labels[score-1], color: colors[score-1] };
}

const Field = (props) => <TextField fullWidth required sx={{ mb: 2 }} {...props} />;
const icon = (Icon) => ({
  startAdornment: (
    <InputAdornment position="start"><Icon sx={{ color: "#8A97AA", fontSize: 20 }} /></InputAdornment>
  )
});

/* ---------- Page ---------- */

export default function Authentication() {
  const [username, setUsername] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [severity, setSeverity] = React.useState("success");
  const [open, setOpen] = React.useState(false);
  const [formState, setFormState] = React.useState(0); // 0 = sign in, 1 = sign up
  const [showPassword, setShowPassword] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
const [fieldErrors, setFieldErrors] = React.useState({});
  const { handleLogin, handleRegister } = React.useContext(AuthContext);
  const isSignIn = formState === 0;
  const strength = passwordStrength(password);

  const notify = (text, sev) => { setMessage(text); setSeverity(sev); setOpen(true); };

  const switchForm = (state) => {
    setFormState(state);
    setError("");
      setFieldErrors({});
    setPassword("");
    setShowPassword(false);
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setError("");
setFieldErrors({});



    const errs = {};
    if (!username.trim()) errs.username = "Enter your username";
    if (!password.trim()) errs.password = "Enter your password";
    if (!isSignIn && !/^\S+@\S+\.\S+$/.test(email)) errs.email = "Enter a valid email";
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;

    try {
      setLoading(true);
      if (isSignIn) {
        const res = await handleLogin(username, password);
        notify(res || "Signed in.", "success");
      } else {
        const res = await handleRegister(username, email, password);
        notify(res || "Account created. Sign in to continue.", "success");
        setEmail("");
        setPassword("");
        setFormState(0);
      }
    } catch (err) {
    if (err.status === 409 && err.field) {
      setFieldErrors({ [err.field]: err.message });   // "username taken" / "email exists"
    } else {
      setError(err.message || "Something went wrong. Try again.");
    }
  }finally {
      setLoading(false);
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Grid container component="main" sx={{ minHeight: "100vh" }}>

    {/* LEFT */}
<Grid
  item xs={false} md={6} lg={7}
  sx={{
    display: { xs: "none", md: "flex" },
    justifyContent: "center",
    position: "relative", overflow: "hidden", color: "#fff",
    p: { md: 5, lg: 8 },
    background: "radial-gradient(120% 90% at 0% 0%, #1D4C94 0%, #0F2447 55%, #0A1730 100%)"
  }}
>
  <Box className="auth-glow" />

  {/* ONE wrapper holds everything, stacked top to bottom */}
  <Box
    sx={{
      position: "relative", zIndex: 1,
      width: "100%", maxWidth: 620,
      display: "flex", flexDirection: "column", justifyContent: "space-between"
    }}
  >


    <Box sx={{ my: 6 }}>
      <Typography
        component="h2"
        sx={{
          fontSize: { md: 38, lg: 56 }, fontWeight: 700, lineHeight: 1.1,
          letterSpacing: "-0.03em", maxWidth: 600, mb: 2
        }}
      >
        Meet face to face, from anywhere.
      </Typography>
      <Typography sx={{ color: "#B7C8E0", fontSize: 17, lineHeight: 1.7, maxWidth: 480, mb: 5 }}>
        HD video, crisp audio and screen sharing. Start or join a meeting in seconds, no downloads.
      </Typography>
      <MeetingPreview />
    </Box>

    <Typography sx={{ color: "#8FA6C8", fontSize: 13 }}>
      Free to use · Your meetings stay private
    </Typography>
  </Box>
</Grid>

        {/* RIGHT */}
        <Grid
          item xs={12} md={6} lg={5}
          sx={{ display: "flex", alignItems: "center", justifyContent: "center", p: { xs: 3, sm: 5 }, bgcolor: "#F7F9FC" }}
        >
              
          <Box sx={{
              width: "100%", maxWidth: 440, p: { xs: 0, sm: 4 },
              bgcolor: { sm: "#fff" }, borderRadius: 4,
              border: { sm: "1px solid #E3E9F3" },
              boxShadow: { sm: "0 10px 30px rgba(20,35,60,0.06)" }
            }}>
            {/* <Box sx={{ display: { xs: "flex", md: "none" }, justifyContent: "center", mb: 4 }}>
              <Box component="a" href="/" sx={{ display: "inline-flex" }}>
              <Logo height={44} />
              </Box>
            </Box> */}
            <Box sx={{ display: "flex", justifyContent: "center", mb: 3 }}>
  <Box component="a" href="/" sx={{ display: "inline-flex" }}>
    <Logo height={56} sx={{ objectPosition: "center" }} />
  </Box>
</Box>

            <Typography component="h1" sx={{ fontSize: 30, fontWeight: 800, letterSpacing: "-0.02em", color: INK }}>
              {isSignIn ? "Welcome back" : "Create your account"}
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 0.5, mb: 3, fontSize: 15 }}>
              {isSignIn ? "Sign in to start or join a meeting." : "It takes under a minute."}
            </Typography>

            {/* Segmented switch */}
            <Box
              role="tablist"
              sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", p: 0.5, mb: 3, bgcolor: "#E8EDF5", borderRadius: 3 }}
            >
              {["Sign in", "Sign up"].map((label, i) => (
                <Button
                  key={label}
                  role="tab"
                  aria-selected={formState === i}
                  onClick={() => switchForm(i)}
                  sx={{
                    py: 1, borderRadius: 2.5,
                    color: formState === i ? INK : "#6B7A90",
                    bgcolor: formState === i ? "#fff" : "transparent",
                    boxShadow: formState === i ? "0 1px 3px rgba(20,35,60,0.15)" : "none",
                    "&:hover": { bgcolor: formState === i ? "#fff" : "rgba(255,255,255,0.5)" }
                  }}
                >
                  {label}
                </Button>
              ))}
            </Box>

            <Box component="form" onSubmit={handleAuth} noValidate>
              {!isSignIn && (
                <Field
                  label="Email" type="email" value={email} autoComplete="email"
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setFieldErrors((f) => ({ ...f, email: "" }));
                  }}
                   InputProps={icon(MailOutlineRounded)}
                  error={!!fieldErrors.email} helperText={fieldErrors.email}
                  
                />
              )}

              <Field
                label="Username" value={username} autoComplete="username" autoFocus
                onChange={(e) => {
                  setUsername(e.target.value);
                  setFieldErrors((f) => ({ ...f, username: "" }));
                }}
                InputProps={icon(PersonOutlineRounded)}
                error={!!fieldErrors.username} helperText={fieldErrors.username}
             />

              <Field
                label="Password" type={showPassword ? "text" : "password"} value={password}
                autoComplete={isSignIn ? "current-password" : "new-password"}
               onChange={(e) => {
                  setPassword(e.target.value);
                  setFieldErrors((f) => ({ ...f, password: "" }));
                }}
                error={!!fieldErrors.password} helperText={fieldErrors.password}
                sx={{ mb: isSignIn ? 1 : 0.5 }}
                InputProps={{
                  ...icon(LockOutlined),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        edge="end"
                        onClick={() => setShowPassword((s) => !s)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                       {showPassword ? <VisibilityOffOutlined /> : <VisibilityOutlined />}
                      </IconButton>
                    </InputAdornment>
                  )
                }}
              />

              {!isSignIn && password && (
                <Box sx={{ mb: 1 }}>
                  <LinearProgress
                    variant="determinate"
                    value={(strength.score / 4) * 100}
                    sx={{
                      height: 5, borderRadius: 3, bgcolor: "#E8EDF5",
                      "& .MuiLinearProgress-bar": { bgcolor: strength.color, borderRadius: 3 }
                    }}
                  />
                  <Typography sx={{ fontSize: 12, mt: 0.5, color: strength.color }}>
                    {strength.label}
                  </Typography>
                </Box>
              )}

              {error && (
                <Alert severity="error" role="alert" sx={{ mt: 1, borderRadius: 2 }}>
                  {error}
                </Alert>
              )}

              <Button
                type="submit" fullWidth variant="contained" size="large" disabled={loading}
                sx={{ mt: 3, py: 1.5, fontSize: 15, borderRadius: 3, "&:hover": { bgcolor: "#2865D8", boxShadow: "none" } }}
              >
                {loading ? "Please wait…" : isSignIn ? "Sign in" : "Create account"}
              </Button>
            </Box>

            <Typography color="text.secondary" sx={{ mt: 3, fontSize: 14, textAlign: "center" }}>
              {isSignIn ? "New to ConnectHub?" : "Already have an account?"}{" "}
              <Box
                component="button" type="button" onClick={() => switchForm(isSignIn ? 1 : 0)}
                sx={{ border: 0, bgcolor: "transparent", p: 0, font: "inherit", fontWeight: 600, color: BRAND, cursor: "pointer", "&:hover": { textDecoration: "underline" } }}
              >
                {isSignIn ? "Create an account" : "Sign in"}
              </Box>
            </Typography>

            <Typography sx={{ mt: 6, fontSize: 12, color: "#8A97AA", textAlign: "center" }}>
              © {new Date().getFullYear()} ConnectHub
            </Typography>
          </Box>
        </Grid>
      </Grid>

      <Snackbar
        open={open} autoHideDuration={5000} onClose={() => setOpen(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert onClose={() => setOpen(false)} severity={severity} variant="filled" sx={{ width: "100%" }}>
          {message}
        </Alert>
      </Snackbar>
    </ThemeProvider>
  );
}