export const CART_WISHLIST_UPDATED_EVENT = "shopus:cart-wishlist-updated";

export const notifyCartWishlistUpdated = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(CART_WISHLIST_UPDATED_EVENT));
  }
};
