import * as React from "react";
import { styled, alpha } from "@mui/material/styles";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Toolbar from "@mui/material/Toolbar";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import InputBase from "@mui/material/InputBase";
import Badge from "@mui/material/Badge";
import MenuItem from "@mui/material/MenuItem";
import Menu from "@mui/material/Menu";
import MenuIcon from "@mui/icons-material/Menu";
import SearchIcon from "@mui/icons-material/Search";
import AccountCircle from "@mui/icons-material/AccountCircle";
import MoreIcon from "@mui/icons-material/MoreVert";
import { useNavigate } from "react-router-dom";
import ShoppingCartCheckoutIcon from "@mui/icons-material/ShoppingCartCheckout";
import { useCart } from "../context/CartContext";
import CollectionsBookmarkIcon from "@mui/icons-material/CollectionsBookmark";
import HomeIcon from "@mui/icons-material/Home";
import { useLocation } from 'react-router-dom';


const Search = styled("div")(({ theme }) => ({
  position: "relative",
  borderRadius: theme.shape.borderRadius,
  backgroundColor: alpha(theme.palette.common.white, 0.15),
  "&:hover": {
    backgroundColor: alpha(theme.palette.common.white, 0.25)
  },
  marginRight: theme.spacing(2),
  marginLeft: 0,
  width: "100%",
  [theme.breakpoints.up("sm")]: {
    marginLeft: theme.spacing(3),
    width: "auto"
  }
}));

const SearchIconWrapper = styled("div")(({ theme }) => ({
  padding: theme.spacing(0, 2),
  height: "100%",
  position: "absolute",
  pointerEvents: "none",
  display: "flex",
  alignItems: "center",
  justifyContent: "center"
}));

const StyledInputBase = styled(InputBase)(({ theme }) => ({
  color: "inherit",
  "& .MuiInputBase-input": {
    padding: theme.spacing(1, 1, 1, 0),
    paddingLeft: `calc(1em + ${theme.spacing(4)})`,
    transition: theme.transitions.create("width"),
    width: "100%",
    [theme.breakpoints.up("md")]: {
      width: "20ch"
    }
  }
}));

export default function PrimarySearchAppBar() {
  const [anchorEl, setAnchorEl] = React.useState(null);
  const [mobileMoreAnchorEl, setMobileMoreAnchorEl] = React.useState(null);
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const { cartItemLength, fetchCart } = useCart();
  // fectch cart item length for carticon badge
  React.useEffect(() => {
    fetchCart();
  }, [fetchCart]);
  
  const [isAdmin, setIsAdmin] = React.useState(false);

  const checkAuthStatus = () => {
  const token = localStorage.getItem("token");
  const user = localStorage.getItem("user");
  const adminAuthToken = localStorage.getItem("authToken");

  if (adminAuthToken) {
    setIsAdmin(true);
    setIsAuthenticated(false); // Admin and user are mutually exclusive
  } else if (token && user) {
    setIsAuthenticated(true);
    setIsAdmin(false); // Regular user logged in
  } else {
    setIsAdmin(false);
    setIsAuthenticated(false); // No user or admin logged in
  }
};

const location = useLocation();

  React.useEffect(() => {
    checkAuthStatus();

    window.addEventListener('storage', checkAuthStatus);
    window.addEventListener('authChange', checkAuthStatus);
    window.addEventListener("adminAuthChange", checkAuthStatus);

    return () => {
      window.removeEventListener('storage', checkAuthStatus);
      window.removeEventListener('authChange', checkAuthStatus);
      window.removeEventListener("adminAuthChange", checkAuthStatus);

    };
  }, [location.pathname]);

  const isMenuOpen = Boolean(anchorEl);
  const isMobileMenuOpen = Boolean(mobileMoreAnchorEl);

  const navigate = useNavigate();

  const handleProfileMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMobileMenuClose = () => {
    setMobileMoreAnchorEl(null);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    handleMobileMenuClose();
  };

  const handleMobileMenuOpen = (event) => {
    setMobileMoreAnchorEl(event.currentTarget);
  };

  const handleProfileClick = () => {
    navigate("/profile");
    handleMenuClose();
  };

  const handleAuthClick = () => {
    navigate("/auth");
    handleMenuClose();
  };
  const handleAdminAuthClick = () => {
  navigate("/admin");
  handleMenuClose();
  window.dispatchEvent(new Event("adminAuthChange"));
};

  const handleCheckoutClick = () => {
    navigate("/checkout");
    handleMenuClose();
  };
  const handleSignOut = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setIsAuthenticated(false);
    window.dispatchEvent(new Event("authChange"));
    navigate("/");
    handleMenuClose();
  };

  const handleAdminSignOut = () => {
    localStorage.removeItem("authToken");
    setIsAdmin(false);
    navigate("/admin");
    handleMenuClose();
    window.dispatchEvent(new Event("adminAuthChange"));

  };
  const handleHomeClick = () => {
    navigate("/");
    handleMenuClose();
  };
  const handleAdminHomeClick = () => {
  navigate("/admin/dashboard", { state: { refresh: true } });
  checkAuthStatus();
  handleMenuClose();
};

  const menuId = "primary-search-account-menu";
  const renderMenu = (
    <Menu
  anchorEl={anchorEl}
  anchorOrigin={{
    vertical: "top",
    horizontal: "right"
  }}
  id={menuId}
  keepMounted
  transformOrigin={{
    vertical: "top",
    horizontal: "right"
  }}
  open={isMenuOpen}
  onClose={handleMenuClose}
>
  {/* Home is always visible */}

  {isAdmin ? (
      // If admin is authenticated, only show Sign Out
      [
        <MenuItem key="admin-home" onClick={handleAdminHomeClick}>Home</MenuItem>,
        <MenuItem key="admin-signout" onClick={handleAdminSignOut}>Sign Out (Admin)</MenuItem>
      ]
    ) : isAuthenticated ? (
      // If user is authenticated (but not admin), show Profile and Sign Out
      [
        <MenuItem key="user-home" onClick={handleHomeClick}>Home</MenuItem>,
        <MenuItem key="user-profile" onClick={handleProfileClick}>Profile</MenuItem>,
        <MenuItem key="user-signout" onClick={handleSignOut}>Sign Out</MenuItem>
      ]
    ) : (
      // If neither admin nor user is authenticated, show login options
      [
        <MenuItem key="home" onClick={handleHomeClick}>Home</MenuItem>,
        <MenuItem key="admin-login" onClick={handleAdminAuthClick}>Admin Log In</MenuItem>,
        <MenuItem key="login-signup" onClick={handleAuthClick}>Log in / Sign up</MenuItem>
      ]
    )}
</Menu>
  );

    const mobileMenuId = "primary-search-account-menu-mobile";
    const renderMobileMenu = (
        <Menu
            anchorEl={mobileMoreAnchorEl}
            anchorOrigin={{
                vertical: "top",
                horizontal: "right"
            }}
            id={mobileMenuId}
            keepMounted
            transformOrigin={{
                vertical: "top",
                horizontal: "right"
            }}
            open={isMobileMenuOpen}
            onClose={handleMobileMenuClose}
        >
            <MenuItem onClick={handleHomeClick}>
                <IconButton size="large" aria-label="show cart length" color="inherit">
                    <HomeIcon/>
                </IconButton>
                <p>Home</p>
        </MenuItem>
           
        {isAuthenticated ? (
          <> <MenuItem onClick={handleCheckoutClick}>
          <IconButton
              size="large"
              aria-label="show cart length"
              color="inherit"
              onClick={handleCheckoutClick}
          >
              <Badge badgeContent={cartItemLength}>
                  <ShoppingCartCheckoutIcon/>
              </Badge>
          </IconButton>
          <p>Checkout</p>
      </MenuItem>
      <MenuItem onClick={() => navigate("/wishlist")}>
          <IconButton
              size="large"
              aria-label="show cart length"
              color="inherit"
              onClick={() => navigate("/wishlist")}
          >
              <CollectionsBookmarkIcon/>
          </IconButton>
          <p>Wish List</p>
            </MenuItem>
            <MenuItem onClick={handleProfileMenuOpen}>
                    <IconButton
                        size="large"
                        aria-label="account of current user"
                        aria-controls="primary-search-account-menu"
                        aria-haspopup="true"
                        color="inherit"
                    >
                        <AccountCircle/>
                    </IconButton>
                    <p>Profile</p>
                </MenuItem></>
                
            ) : (
                <MenuItem onClick={handleAuthClick}>
                    <IconButton
                        size="large"
                        aria-label="log in or sign up"
                        color="inherit"
                    >
                        <AccountCircle/>
                    </IconButton>
                    <p>Log in / Sign up</p>
                </MenuItem>
            )}
        </Menu>
    );

    return (
      <Box sx={{ flexGrow: 1, width: "100%" }}>
        <AppBar position="static">
          <Toolbar>
            <IconButton
              onClick={() => navigate(isAdmin ? "/admin/dashboard" : "/")}
            >
              <Typography
                variant="h6"
                noWrap
                component="div"
                sx={{ display: { xs: "none", sm: "block" } }}
                color="white"
              >
                Old Phone Deals
              </Typography>
            </IconButton>
            {!isAdmin && (
              <Search>
                <SearchIconWrapper>
                  <SearchIcon />
                </SearchIconWrapper>
                <StyledInputBase
                  placeholder="Search…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  inputProps={{ "aria-label": "search" }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      navigate(`/search?q=${encodeURIComponent(query)}`);
                    }
                  }}
                />
              </Search>
            )}
            <Box sx={{ flexGrow: 1 }} />
            <Box sx={{ display: { xs: "none", md: "flex" } }}>
              {!isAdmin && isAuthenticated && (
                <>
                  <IconButton
                    size="large"
                    aria-label="show cart length"
                    color="inherit"
                    onClick={() => navigate("/wishlist")}
                  >
                    <CollectionsBookmarkIcon />
                  </IconButton>
                  <IconButton
                    size="large"
                    aria-label="show cart length"
                    color="inherit"
                    onClick={handleCheckoutClick}
                  >
                    <Badge badgeContent={cartItemLength}>
                      <ShoppingCartCheckoutIcon />
                    </Badge>
                  </IconButton>
                </>
              )}
              <IconButton
                size="large"
                edge="end"
                aria-label="account of current user"
                aria-controls={menuId}
                aria-haspopup="true"
                onClick={handleProfileMenuOpen}
                color="inherit"
              >
                <AccountCircle />
              </IconButton>
            </Box>

            <Box sx={{ display: { xs: "flex", md: "none" } }}>
              <IconButton
                size="large"
                aria-label="show more"
                aria-controls={mobileMenuId}
                aria-haspopup="true"
                onClick={handleMobileMenuOpen}
                color="inherit"
              >
                <MoreIcon />
              </IconButton>
            </Box>
          </Toolbar>
        </AppBar>
        {renderMobileMenu}
        {renderMenu}
      </Box>
    );
}
