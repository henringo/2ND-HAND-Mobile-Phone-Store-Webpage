import api from "../utils/axios";

export const getPhones = async () => {
  const res = await api.get("/api/phone");
  return res.data;
};
export const getSoldOutSoon = async () => {
  const res = await api.get("api/phone/soldoutsoon");
  return res.data;
};
export const getBestSeller = async () => {
  const res = await api.get("api/phone/bestseller");
  return res.data;
};
export const getPhonebyId = async (id) => {
  const res = await api.get(`api/phone/${id}`);
  return res.data;
};
export const searchPhone = async (q) => {
  const res = await api.get(`api/phone/search?q=${q}`);
  return res.data;
};
// cart services
export const getCart = async () => {
  const res = await api.get("api/cart/");
  return res.data;
};
export const addToCart = async (phoneId, quantity) => {
  const res = await api.post("api/cart/add", { phoneId, quantity });
  return res.data;
};
export const removeFromCart = async (phoneId) => {
  const res = await api.delete("api/cart/remove", { data: { phoneId } });
  return res.data;
};
export const updateQuantity = async (phoneId, updatedQuantity) => {
  const res = await api.put("api/cart/update", { phoneId, updatedQuantity });
  return res.data;
};
export const checkout = async (payload) => {
  const res = await api.post("api/cart/checkout", payload);
  return res.data;
};
// wishlist services
export const addToWishlist = async (phoneId) => {
  const res = await api.post("api/wishlist/toggle", { phoneId });
  return res.data;
};

export const getWishList = async () => {
  const res = await api.get("api/wishlist");
  return res.data;
};
