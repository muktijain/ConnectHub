import React, { useState } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Button,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  Tooltip,
  Container,
  useMediaQuery,
} from "@mui/material";
import {
  Menu as MenuIcon,
  HistoryRounded,
  LogoutRounded,
  Person,
} from "@mui/icons-material";
import { useNavigate, NavLink, Link } from "react-router-dom";

const pages = [{ name: "History", path: "/history", icon: <HistoryRounded /> }];

export default function Navbar() {
  const navigate = useNavigate();
  const isMobile = useMediaQuery("(max-width:900px)");

  const [anchorElNav, setAnchorElNav] = useState(null);
  const [anchorElUser, setAnchorElUser] = useState(null);

  // Logged-out visitors (landing page) get a "Sign in" button instead of
  // the History link and the avatar menu.
  const isLoggedIn = Boolean(localStorage.getItem("token"));

  const handleLogout = () => {
    localStorage.removeItem("token");
    setAnchorElUser(null);
    navigate("/auth");
  };

  return (
    <AppBar
      position="sticky"
      elevation={2}
      sx={{
        background:
          "radial-gradient(120% 150% at 0% 0%, #7e9eca 0%, #5386df 45%, #1b5acf 100%)",
        borderBottom: "1px solid #d8e2f0",
      }}
    >
      <Container maxWidth="xl">
        <Toolbar disableGutters sx={{ minHeight: "76px" }}>
          {/* Logo: a real link, so it works with keyboard and screen readers */}
          <Box
            component={Link}
            to={isLoggedIn ? "/home" : "/"}
            aria-label="ConnectHub home"
            sx={{
              display: "flex",
              alignItems: "center",
              textDecoration: "none",
            }}
          >
            <Box
              component="img"
              src="/connectHub.png"
              alt=""
              sx={{
                height: { xs: 40, md: 52 },
                width: "auto",
                display: "block",
                filter: "drop-shadow(0 2px 4px rgba(0, 0, 0, 0.4))",
                objectFit: "contain",
              }}
            />
          </Box>

          {/* Pushes everything else to the right */}
          <Box sx={{ flexGrow: 1 }} />

          {!isLoggedIn ? (
            <Button
              component={Link}
              to="/auth"
              variant="contained"
              disableElevation
              sx={{
                px: 3,
                py: 1,
                borderRadius: "10px",
                textTransform: "none",
                fontWeight: 600,
                bgcolor: "#3478F6",
                "&:hover": { bgcolor: "#2865D8" },
              }}
            >
              Sign in
            </Button>
          ) : (
            <>
              {/* Desktop navigation */}
              {!isMobile && (
                <Box sx={{ display: "flex", gap: 1 }}>
                  {pages.map((page) => (
                    <Button
                      key={page.name}
                      component={NavLink}
                      to={page.path}
                      startIcon={page.icon}
                      sx={{
                        color: "#C5D0E0",
                        px: 2,
                        py: 1,
                        borderRadius: "10px",
                        textTransform: "none",
                        "&.active": { background: "#263B5D", color: "#FFFFFF" },
                        "&:hover": { background: "#263B5D", color: "#FFFFFF" },
                      }}
                    >
                      {page.name}
                    </Button>
                  ))}
                </Box>
              )}

              {/* Mobile menu */}
              {isMobile && (
                <>
                  <IconButton
                    aria-label="Open menu"
                    onClick={(e) => setAnchorElNav(e.currentTarget)}
                    sx={{ color: "white" }}
                  >
                    <MenuIcon />
                  </IconButton>

                  <Menu
                    anchorEl={anchorElNav}
                    open={Boolean(anchorElNav)}
                    onClose={() => setAnchorElNav(null)}
                  >
                    {pages.map((page) => (
                      <MenuItem
                        key={page.name}
                        onClick={() => {
                          navigate(page.path);
                          setAnchorElNav(null);
                        }}
                      >
                        {page.icon}
                        <Typography sx={{ ml: 1 }}>{page.name}</Typography>
                      </MenuItem>
                    ))}
                  </Menu>
                </>
              )}

              {/* User profile */}
              <Tooltip title="Account settings">
                <IconButton
                  aria-label="Account settings"
                  onClick={(e) => setAnchorElUser(e.currentTarget)}
                  sx={{ ml: 2 }}
                >
                  <Avatar sx={{ bgcolor: "#3478F6", width: 38, height: 38 }}>
                    <Person />
                  </Avatar>
                </IconButton>
              </Tooltip>

              <Menu
                anchorEl={anchorElUser}
                open={Boolean(anchorElUser)}
                onClose={() => setAnchorElUser(null)}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                transformOrigin={{ vertical: "top", horizontal: "right" }}
              >
                <MenuItem onClick={() => setAnchorElUser(null)}>
                  Profile
                </MenuItem>
                <MenuItem onClick={handleLogout}>
                  <LogoutRounded sx={{ mr: 1 }} />
                  Logout
                </MenuItem>
              </Menu>
            </>
          )}
        </Toolbar>
      </Container>
    </AppBar>
  );
}