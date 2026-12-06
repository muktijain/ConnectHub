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
  useMediaQuery
} from "@mui/material";

import {
  VideoCallRounded,
  Menu as MenuIcon,
  HomeRounded,
  HistoryRounded,
  GroupsRounded,
  LogoutRounded
} from "@mui/icons-material";

import { useNavigate, NavLink } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();

  const [anchorElNav, setAnchorElNav] = useState(null);
  const [anchorElUser, setAnchorElUser] = useState(null);

  const isMobile = useMediaQuery("(max-width:900px)");

  const pages = [
    { name: "Home", path: "/home", icon: <HomeRounded /> },
    { name: "Meetings", path: "/meetings", icon: <GroupsRounded /> },
    { name: "History", path: "/history", icon: <HistoryRounded /> }
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    setAnchorElUser(null);
    navigate("/auth");
  };

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        background: "#101D35",
        borderBottom: "1px solid #263750"
      }}
    >
      <Container maxWidth="xl">
        <Toolbar disableGutters sx={{ minHeight: "76px" }}>

          {/* Logo */}
          <Box
            onClick={() => navigate("/home")}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              cursor: "pointer",
              flexGrow: { xs: 1, md: 0 }
            }}
          >
            <Box
              sx={{
                background: "#3478F6",
                borderRadius: "12px",
                width: 42,
                height: 42,
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              <VideoCallRounded sx={{ color: "white", fontSize: 28 }} />
            </Box>

            <Box>
              <Typography
                sx={{
                  color: "white",
                  fontSize: 25,
                  fontWeight: 700,
                  letterSpacing: "-0.5px"
                }}
              >
                ConnectHub
              </Typography>
              {/* <img src="..\public\connectHub.png" alt="ConnectHub Logo" style={{ height: 30 }} /> */}

              {/* <Typography sx={{ color: "#9BAAC0", fontSize: 10 }}>
                Connect anywhere
              </Typography> */}
            </Box>
          </Box>

          {/* Desktop Navigation */}
          {!isMobile && (
            <Box sx={{
              display: "flex",
              gap: 1,
              ml: 8,
              flexGrow: 1
            }}>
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
                    "&.active": {
                      background: "#263B5D",
                      color: "#FFFFFF"
                    },
                    "&:hover": {
                      background: "#263B5D",
                      color: "#FFFFFF"
                    }
                  }}
                >
                  {page.name}
                </Button>
              ))}
            </Box>
          )}

          {/* Mobile Menu */}
          {isMobile && (
            <>
              <IconButton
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
                    <Typography sx={{ ml: 1 }}>
                      {page.name}
                    </Typography>
                  </MenuItem>
                ))}
              </Menu>
            </>
          )}

          {/* User Profile */}
          <Tooltip title="Account settings">
            <IconButton
              onClick={(e) => setAnchorElUser(e.currentTarget)}
              sx={{ ml: 2 }}
            >
              <Avatar
                sx={{
                  bgcolor: "#3478F6",
                  width: 38,
                  height: 38
                }}
              >
                U
              </Avatar>
            </IconButton>
          </Tooltip>

          <Menu
            anchorEl={anchorElUser}
            open={Boolean(anchorElUser)}
            onClose={() => setAnchorElUser(null)}
            anchorOrigin={{
              vertical: "bottom",
              horizontal: "right"
            }}
            transformOrigin={{
              vertical: "top",
              horizontal: "right"
            }}
          >
            <MenuItem onClick={() => setAnchorElUser(null)}>
              Profile
            </MenuItem>

            <MenuItem onClick={handleLogout}>
              <LogoutRounded sx={{ mr: 1 }} />
              Logout
            </MenuItem>
          </Menu>

        </Toolbar>
      </Container>
    </AppBar>
  );
}
