import React, { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Card,
  CardContent,
  CardMedia,
  Snackbar,
  Stack,
  Typography
} from "@mui/material";
import { getWishList } from "../../services/services";
import { useLocation, useNavigate } from "react-router-dom";

const BACKEND_API = process.env.REACT_APP_BACKEND_API;

const WishlistPage = () => {
  const navigate = useNavigate();
  const [wishlist, setWishlist] = useState([]);

  //Alert message states
  const [alertOpen, setAlertOpen] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState("success");

  const [isAuthenticated, setIsAuthenticated] = React.useState(false);

  const checkAuthStatus = () => {
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");

    if (token && user) {
      setIsAuthenticated(true);
    } else {
      setIsAuthenticated(false);
      setAlertMessage("Please log in to see your wish list!");
      setAlertSeverity("error");
      setAlertOpen("true");
      setTimeout(() => {
        navigate("/auth");
      }, 3000);
    }
  };

  const location = useLocation();

  React.useEffect(() => {
    checkAuthStatus();

    window.addEventListener("storage", checkAuthStatus);
    window.addEventListener("authChange", checkAuthStatus);
    window.addEventListener("adminAuthChange", checkAuthStatus);

    return () => {
      window.removeEventListener("storage", checkAuthStatus);
      window.removeEventListener("authChange", checkAuthStatus);
      window.removeEventListener("adminAuthChange", checkAuthStatus);
    };
  }, [location.pathname]);

  const cleanPhoneTitle = (title) => {
    return title
      .replace(
        /\b(CLEAR|CLEAN|CLEAN ESN|GOOD ESN|BAD ESN|LOCKED|UNLOCKED|WORKING|AS IS|FRP LOCKED|ESN)\b/gi,
        ""
      )
      .replace(/\*[A-Z0-9\s]+\*/g, " ")
      .replace(/\b[A-Z]{3,}\b/g, "")
      .replace(/[^a-zA-Z0-9\s]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase()
      .replace(/\b\w/g, (c) => c.toUpperCase());
  };
  const handleClickPhone = (phoneId) => {
    navigate(`/phone/${phoneId}`);
  };

  useEffect(() => {
    const fetchPhones = async () => {
      try {
        const wishlistItems = await getWishList();
        if (wishlistItems.length === 0) {
          setAlertMessage("You don't have any wish list item!");
          setAlertSeverity("error");
          setAlertOpen("false");
        }
        setWishlist(wishlistItems);
      } catch (error) {
        console.error("Error getting sold out wish list items: ", error);
      }
    };
    fetchPhones();
  }, []);

  return isAuthenticated ? (
    <Box sx={{ padding: "10px 5px" }}>
      <Snackbar
        open={alertOpen}
        autoHideDuration={3000}
        onClose={() => setAlertOpen(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={() => setAlertOpen(false)}
          severity={alertSeverity}
          sx={{ width: "100%" }}
        >
          {alertMessage}
        </Alert>
      </Snackbar>
      <Typography variant="h5">Your Wish List Phones</Typography>
      <Stack
        spacing={{ xs: 1, m: 2 }}
        direction={{ xs: "column", sm: "row" }}
        useFlexGap
        sx={{
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center"
        }}
      >
        {wishlist.map((phone) => (
          <Card
            onClick={() => handleClickPhone(phone.phone._id)}
            sx={{ maxWidth: 345, height: 350 }}
          >
            <CardMedia
              sx={{ height: 200, objectFit: "contain" }}
              key={phone.phone._id}
              component="img"
              image={`${BACKEND_API}/${phone.phone.image}`}
            ></CardMedia>
            <CardContent>
              <Typography>{cleanPhoneTitle(phone.phone.title)}</Typography>
              <Typography>Price: ${phone.phone.price}</Typography>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </Box>
  ) : (
    <Snackbar
      open={alertOpen}
      autoHideDuration={3000}
      onClose={() => setAlertOpen(false)}
      anchorOrigin={{ vertical: "top", horizontal: "center" }}
    >
      <Alert
        onClose={() => setAlertOpen(false)}
        severity={alertSeverity}
        sx={{ width: "100%" }}
      >
        {alertMessage}
      </Alert>
    </Snackbar>
  );
};
export default WishlistPage;
