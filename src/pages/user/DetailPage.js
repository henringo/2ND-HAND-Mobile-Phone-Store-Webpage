import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
  getPhonebyId,
  addToCart,
  addToWishlist,
  getCart,
  getWishList
} from "../../services/services";
import {
  CardActions,
  CardContent,
  CardMedia,
  Collapse,
  Grid,
  IconButton,
  Input,
  Stack,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import FavoriteIcon from "@mui/icons-material/Favorite";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import { useCart } from "../../context/CartContext";

const BACKEND_API = process.env.REACT_APP_BACKEND_API;

const DetailPage = () => {
  const navigate = useNavigate();
  const [phone, setPhone] = useState(null);
  const [reviews, setReviews] = useState(null);
  const [expandReviews, setExpandReviews] = useState(false);
  const [expandComments, setExpandComments] = useState(false);
  const [seller, setSeller] = useState(null);
  const [quantity, setAddQuantity] = useState(0);
  const { cartItemLength, fetchCart } = useCart();
  const [open, setOpen] = React.useState(false);
  const [confirmContent, setConfirmContent] = useState("");
  const [cartItems, setCartItems] = useState([]);
  const [inWishlist, setInWishlist] = useState(false);

  const handleClickOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const [isAuthenticated, setIsAuthenticated] = React.useState(false);

  const checkAuthStatus = () => {
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");

    if (token && user) {
      setIsAuthenticated(true);
    } else {
      setIsAuthenticated(false);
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
  useEffect(() => {
    const fecthUpdatedCartItems = async () => {
      try {
        const cartItems = await getCart();
        setCartItems(cartItems);
      } catch (error) {
        console.error("Error getting phones in cart: ", error);
      }
    };
    fecthUpdatedCartItems();
  }, []);

  useEffect(() => {
    const fetchPhones = async () => {
      try {
        const wishlistItems = await getWishList();
        console.log(wishlistItems);

        const added = wishlistItems.find(
          (item) => item.phone._id === phone._id
        );
        console.log(added);
        setInWishlist(added); // wishlistItems.find((item) => )
      } catch (error) {
        console.error("Error getting wish list items: ", error);
      }
    };
    if (phone?._id) {
      fetchPhones();
    }
  }, [phone?._id]);

  const handleAddingQuantity = (event) => {
    setAddQuantity(event.target.value === "" ? 0 : Number(event.target.value));
  };

  const params = useParams();
  const phoneId = params.id;
  // handle expand review
  const handleExpand = () => {
    setExpandReviews(!expandReviews);
  };
  //handle expand comment
  const handleExpandComment = () => {
    setExpandComments(!expandComments);
  };
  const [adding, setAdding] = useState({
    cart: false,
    wishlist: false
  });

  const handleToggleWishlist = async () => {
    setAdding((a) => ({ ...a, wishlist: true }));
    try {
      if (inWishlist) {
        await addToWishlist(phone._id);
        setInWishlist(false);
        alert("Removed from wishlist");
      } else {
        await addToWishlist(phone._id);
        setInWishlist(true);
        alert("Added to wishlist");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAdding((a) => ({ ...a, wishlist: false }));
    }
  };

  const fecthPhoneDetails = async () => {
    try {
      const data = await getPhonebyId(phoneId);
      setPhone(data.phone);
      setReviews(data.reviews);
      setSeller(data.seller);
      setInWishlist(data.inWishlist);
    } catch (error) {
      console.log(
        `Error while fetching phone details with id: ${phoneId}: ${error}`
      );
    }
  };

  // Get details data
  useEffect(() => {
    fecthPhoneDetails();
  }, [phoneId]);

  // handle add to cart
  const handleAddToCart = async (quantity) => {
    setAdding((a) => ({ ...a, cart: true }));
    if (!isAuthenticated) {
      alert("You must log in to add this phone to your cart!");
      setTimeout(() => navigate("/auth"));
    } else if (quantity) {
      try {
        const currentQuantity =
          cartItems.find((item) => item.phone._id === phone._id)?.quantity || 0;

        if (currentQuantity + quantity > phone.stock) {
          quantity = phone.stock;
          alert(
            `Our current stock is only ${phone.stock}!\nYou added ${phone.stock} of this phone to your cart!`
          );
        }

        await addToCart(phone._id, quantity);
        setConfirmContent(
          `Added ${currentQuantity + quantity} ${cleanPhoneTitle(
            phone.title
          )} to cart!\nPlease proceed your checkout as soon as possible, ${
            phone.totalInCart
          } of this phone were added to others cart!`
        );
        setOpen(true);
        await fecthPhoneDetails();
        setAddQuantity(0);
        fetchCart();
      } catch (err) {
        console.error(err);
      } finally {
        setAdding((a) => ({ ...a, cart: false }));
      }
    }
  };
  if (!phone) {
    return <Typography>Loading...</Typography>;
  }
  return (
    <Grid container spacing={2} sx={{ padding: 2, maxWidth: "80vw" }}>
      <Grid size={4}>
        <CardMedia
          sx={{ height: 200, objectFit: "contain" }}
          key={phone._id}
          component="img"
          image={`${BACKEND_API}/${phone.image}`}
        ></CardMedia>
        <CardActions>
          <IconButton>
            <FavoriteIcon
              color={inWishlist ? "primary" : "disabled"}
              onClick={handleToggleWishlist}
            />
          </IconButton>
          <Input
            value={quantity}
            size="small"
            onChange={handleAddingQuantity}
            inputProps={{
              min: 0,
              max: `${phone.stock}`,
              type: "number",
              "aria-labelledby": "input-slider"
            }}
          />
          <IconButton>
            <AddShoppingCartIcon
              color="primary"
              onClick={() => handleAddToCart(quantity)}
            />
          </IconButton>
        </CardActions>
      </Grid>
      <Grid size={8}>
        <Stack spacing={2}>
          <CardContent>
            <Typography>{cleanPhoneTitle(phone.title)}</Typography>
            <Typography>Brand: {phone.brand}</Typography>
            <Typography>Stock: {phone.stock}</Typography>
            <Typography>
              Seller: {seller.firstname} {seller.lastname}
            </Typography>
            <Typography>Price: ${phone.price}</Typography>
          </CardContent>
        </Stack>
        <Typography>Reviews</Typography>
        <CardContent>
          {reviews.slice(0, 3).map((review) => (
            <CardContent>
              <Typography>Reviewer: {review.reviewer.firstname}</Typography>
              <Typography>Rating: {review.rating}</Typography>

              <Typography>
                Comment:{" "}
                {review.comment.length <= 200 ? (
                  review.comment
                ) : (
                  <>
                    {review.comment.length <= 200 ? (
                      <>{review.comment}</>
                    ) : (
                      <>
                        {!expandComments ? (
                          <>
                            {review.comment.slice(0, 200)} ...
                            <Button
                              variant="text"
                              color="info"
                              size="small"
                              onClick={handleExpandComment}
                            >
                              Show more
                            </Button>
                          </>
                        ) : (
                          <>
                            {review.comment}
                            <Button
                              variant="text"
                              color="info"
                              size="small"
                              onClick={handleExpandComment}
                            >
                              Show less ...
                            </Button>
                          </>
                        )}
                      </>
                    )}
                  </>
                )}
              </Typography>
            </CardContent>
          ))}
        </CardContent>
        {reviews.length > 3 && (
          <>
            <Stack spacing={2} direction="row">
              <Typography> Show all reviews</Typography>
              <ExpandMoreIcon
                expand={expandReviews}
                onClick={handleExpand}
              ></ExpandMoreIcon>
            </Stack>
            <Collapse in={expandReviews} timeout="auto" unmountOnExit>
              <CardContent>
                {reviews.slice(3).map((review) => (
                  <>
                    <Typography>
                      Reviewer: {review.reviewer.firstname}
                    </Typography>
                    <Typography>Rating: {review.rating}</Typography>

                    <Typography>
                      Comment: {review.comment.slice(0, 200)}
                    </Typography>
                  </>
                ))}
              </CardContent>
            </Collapse>
          </>
        )}
      </Grid>
      <Dialog
        open={open}
        onClose={handleClose}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">{confirmContent}</DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            Do you want to continue shopping or move to checkout?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => navigate("/")}>Continue Shopping</Button>
          <Button onClick={() => navigate("/checkout")} autoFocus>
            Checkout
          </Button>
        </DialogActions>
      </Dialog>
    </Grid>
  );
};

export default DetailPage;
