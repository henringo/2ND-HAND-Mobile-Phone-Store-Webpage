import React, { useEffect, useState } from "react";
import {
  getCart,
  removeFromCart,
  updateQuantity,
  checkout as confirmTransaction
} from "../../services/services";
import {
  Alert,
  Button,
  CardMedia,
  Container,
  Input,
  Paper,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { useLocation, useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";

const BACKEND_API = process.env.REACT_APP_BACKEND_API;
const CheckoutPage = () => {
  const navigate = useNavigate();

  const [isAuthenticated, setIsAuthenticated] = React.useState(false);

  const checkAuthStatus = () => {
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");

    if (token && user) {
      setIsAuthenticated(true);
    } else {
      setIsAuthenticated(false);
      setAlertMessage("Please log in to check out!");
      setAlertSeverity("error");
      setAlertOpen("true");
      setTimeout(() => {
        navigate("/auth");
      }, 3000); // No user logged in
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

  const [addQuantity, setAddQuantity] = useState({});
  const [adjustedQuantity, setAdjustedQuantity] = useState({});
  const handleAddQuantity = (event, phoneId) => {
    const quantity = event.target.value === "" ? 0 : Number(event.target.value);
    setAddQuantity((prev) => ({ ...prev, [phoneId]: quantity }));
  };

  const [cartItem, setCartItem] = useState([]);
  const { cartItemLength, fetchCart } = useCart();
  //Alert message states
  const [alertOpen, setAlertOpen] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState("success");
  // fetch cart items
  const fetchCartItems = async () => {
    try {
      const cartItems = await getCart();
      const quantityMap = {};
      cartItems.forEach((item) => {
        quantityMap[item.phone._id] = item.quantity;
      });
      setAdjustedQuantity(quantityMap);
      setAddQuantity(quantityMap);
      setCartItem(cartItems);
    } catch (error) {
      console.error("Error getting phones in cart: ", error);
    }
  };

  // fecth cart items whenever one item is edited in quantity
  const fecthUpdatedCartItems = async () => {
    try {
      const cartItems = await getCart();
      setCartItem(cartItems);
    } catch (error) {
      console.error("Error getting phones in cart: ", error);
    }
  };
  const handleRemoveItem = async (phoneId) => {
    setAlertMessage("You removed one phone!");
    setAlertSeverity("success");
    setAlertOpen("true");
    await removeFromCart(phoneId);
    await fetchCartItems();
    await fetchCart();
  };

  const handleUpdateQuantity = async (phoneId, quantity) => {
    if (quantity === 0) {
      await handleRemoveItem(phoneId);
    } else {
      setAdjustedQuantity((prev) => ({ ...prev, [phoneId]: quantity }));
      setAlertMessage("You updated quantity one phone!");
      setAlertSeverity("success");
      setAlertOpen("true");
      await updateQuantity(phoneId, quantity);
      await fecthUpdatedCartItems();
      await fetchCart();
    }
  };

  const handleTransaction = async (cartItem) => {
    if (cartItem.length === 0) {
      setAlertMessage("You have no phone to checkout!");
      setAlertSeverity("error");
      setAlertOpen("true");
    } else {
      try {
        // build the payload
        const payload = {
          cartItems: cartItem.map((ci) => ({
            phoneId: ci.phone._id,
            quantity: ci.quantity
          })),
          total: cartItem.reduce(
            (sum, ci) => sum + ci.quantity * ci.phone.price,
            0
          )
        };
        setAlertMessage(
          "You paid for all selected items!\nThank you for shopping with us! You phones are on the way shipping to you!"
        );
        setAlertSeverity("success");
        setAlertOpen("true");

        // call the backend
        await confirmTransaction(payload);

        // optionally clear the UI/cart context
        await fecthUpdatedCartItems();
        fetchCart();
        setTimeout(() => {
          navigate("/");
        }, 3000);
        // redirect to the home page
      } catch (err) {
        console.error("Checkout failed:", err);
        alert(
          "There was a problem recording your transaction. Please try again."
        );
      }
    }
  };

  const handleClickPhone = (phoneId) => {
    navigate(`phone/${phoneId}`);
  };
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
  // fetch cart items wheneove ropen the checkout page
  useEffect(() => {
    fetchCartItems();
  }, []);

  return isAuthenticated ? (
    <Container
      sx={{
        marginTop: "1rem",
        display: "flex",
        flexDirection: "column",
        alignItems: "center"
      }}
    >
      <Button onClick={() => navigate(-1)}>Return</Button>
      <TableContainer component={Paper}>
        <Table sx={{ minWidth: 650 }} aria-label="simple table">
          <TableHead>
            <TableRow>
              <TableCell colSpan={2}>Products</TableCell>
              <TableCell>Price</TableCell>
              <TableCell>Qty</TableCell>
              <TableCell>Update Qty</TableCell>
              <TableCell>Subtotal</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {cartItem &&
              cartItem.map((phone) => (
                <TableRow
                  key={phone.phone._id}
                  sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                >
                  <TableCell component="th" scopr="row">
                    {cleanPhoneTitle(phone.phone.title)}
                  </TableCell>
                  <TableCell>
                    <CardMedia
                      sx={{ maxWidth: 100 }}
                      component="img"
                      image={`${BACKEND_API}/${phone.phone.image}`}
                      alt={`${phone.phone.title}`}
                      onClick={() => handleClickPhone(phone._id)}
                    />
                  </TableCell>
                  <TableCell>${phone.phone.price}</TableCell>
                  <TableCell>{adjustedQuantity[phone.phone._id]}</TableCell>
                  <TableCell>
                    <Input
                      value={addQuantity[phone.phone._id]}
                      size="small"
                      onChange={(e) => handleAddQuantity(e, phone.phone._id)}
                      inputProps={{
                        min: 0,
                        max:
                          phone.phone.stock > phone.quantity
                            ? phone.phone.stock
                            : phone.quantity,
                        type: "number",
                        "aria-labelledby": "input-slider"
                      }}
                    />
                  </TableCell>

                  <TableCell>
                    ${adjustedQuantity[phone.phone._id] * phone.phone.price}
                  </TableCell>
                  <TableCell>
                    <DeleteIcon
                      color="error"
                      onClick={() => handleRemoveItem(phone.phone._id)}
                    />
                  </TableCell>
                  <TableCell>
                    <Button
                      color="primary"
                      variant="outlined"
                      onClick={() =>
                        handleUpdateQuantity(
                          phone.phone._id,
                          addQuantity[phone.phone._id]
                        )
                      }
                    >
                      SAVE
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Button color="info" onClick={() => handleTransaction(cartItem)}>
        Confirm Transaction
      </Button>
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
    </Container>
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
export default CheckoutPage;
