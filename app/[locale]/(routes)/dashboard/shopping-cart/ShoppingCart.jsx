"use client";
import { useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { FaShoppingBag } from "react-icons/fa";
import Button from "@/app/[locale]/components/buttons/Button";
import EmptyData from "@/app/[locale]/components/containers/EmptyData";
import { toastStateFromRedux } from "@/app/[locale]/lib/features/toastSlice";
import { setCartHatQuantity } from "@/app/[locale]/lib/services/cart-items/cartItems";
import { Link } from "@/app/i18n/navigation";
import HatCard from "../../../components/containers/HatCard";
import SectionContainer from "@/app/[locale]/components/containers/SectionContainer";
import OrderCheckoutModal from "./OrderCheckoutModal";

const formatPrice = (price) => {
  if (price === null || price === undefined || price === "") return "$0";

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(Math.round(Number(price)));
};

const getErrorMessage = (error) =>
  error?.message || "Unable to update your cart. Please try again.";

const CartItem = ({ item, isUpdating, onQuantityChange }) => {
  const hat = item.hat;
  const quantity = Number(item.quantity || 1);

  return (
    <HatCard
      hat={hat}
      variant="order"
      quantity={quantity}
      isUpdating={isUpdating}
      onQuantityChange={(nextQuantity) => onQuantityChange(item, nextQuantity)}
      showOrderButton={false}
    />
  );
};

export default function ShoppingCart({ items = [], profile }) {
  const dispatch = useDispatch();
  const [cartItems, setCartItems] = useState(items);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [updatingItemId, setUpdatingItemId] = useState(null);
  const subtotal = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) =>
          sum + Number(item.hat?.price || 0) * Number(item.quantity || 1),
        0,
      ),
    [cartItems],
  );
  const totalQuantity = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) => sum + Math.max(1, Number(item.quantity || 1)),
        0,
      ),
    [cartItems],
  );

  const updateCartItemQuantity = async (item, nextQuantity) => {
    const safeQuantity = Math.max(1, Number(nextQuantity) || 1);

    if (!item?.hat?.id || safeQuantity === Number(item.quantity || 1)) {
      return;
    }

    const previousItems = cartItems;
    setUpdatingItemId(item.id);
    setCartItems((currentItems) =>
      currentItems.map((currentItem) =>
        currentItem.id === item.id
          ? { ...currentItem, quantity: safeQuantity }
          : currentItem,
      ),
    );

    try {
      const result = await setCartHatQuantity(item.hat.id, safeQuantity);

      setCartItems((currentItems) =>
        currentItems.map((currentItem) =>
          currentItem.id === item.id
            ? { ...currentItem, quantity: result.quantity }
            : currentItem,
        ),
      );
    } catch (error) {
      setCartItems(previousItems);
      dispatch(
        toastStateFromRedux({
          type: "error",
          msg: getErrorMessage(error),
        }),
      );
    } finally {
      setUpdatingItemId(null);
    }
  };

  const orderCart = async () => {
    setIsCheckoutOpen(true);
  };

  const handleOrdered = (order) => {
    setCartItems([]);
    dispatch(
      toastStateFromRedux({
        type: "success",
        msg: `Order #${String(order.id).slice(0, 8)} placed successfully.`,
      }),
    );
  };

  if (!cartItems.length) {
    return (
      <EmptyData
        title="Shopping cart"
        subTitle="Your cart is ready when you are."
        message="Browse hats and add a La Fidelite hat to start your order."
        icon={<FaShoppingBag />}
      />
    );
  }

  return (
    <>
      <SectionContainer
        title="Your Cart"
        subTitle="Hats you are preparing to order."
        className="rounded-md bg-primary-bg"
        innerLayout="mt-3 grid gap-3 xl:grid-cols-[4fr_1.5fr]"
      >
        <div className="rounded-md bg-chocolate/25 px-4 py-2">
          <div className="grid grid-cols-[1fr_auto_auto] gap-4 pb-2 border-b border-chino/30 text-[10px] font-black uppercase text-chino max-sm:hidden">
            <span>Product</span>
            <span>Quantity</span>
            <span className="text-right">Subtotal</span>
          </div>
          <div>
            {cartItems.map((item) => (
              <CartItem
                key={item.id}
                item={item}
                isUpdating={updatingItemId === item.id}
                onQuantityChange={updateCartItemQuantity}
              />
            ))}
          </div>
          <div className="flex border-t pt-3 border-chino/30 flex-wrap items-center justify-between gap-3">
            <Link
              href="/"
              className="text-xs font-black uppercase text-chino transition-colors hover:text-gold"
            >
              Continue shopping
            </Link>
            <p className="text-xs font-bold uppercase text-chino">
              {totalQuantity} {totalQuantity === 1 ? "hat" : "hats"} in cart
            </p>
          </div>
        </div>

        <aside className="h-fit rounded-md bg-chocolate/25 p-3 text-cream xl:sticky xl:top-24">
          <h3 className="text-xl font-bold uppercase tracking-normal text-cream">
            Cart Summary
          </h3>
          <div className="mt-2 space-y-3 border-y border-chino/25 py-4 text-sm font-bold">
            <div className="flex items-center justify-between gap-3">
              <span className="text-chino">Items</span>
              <span>{totalQuantity}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-chino">Shipping</span>
              <span>Free</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-chino">Tax</span>
              <span>{formatPrice(0)}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-chino">Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3 text-lg font-black">
            <span>Total</span>
            <span>{formatPrice(subtotal)}</span>
          </div>

          <Button
            text="Order Hat"
            className="mt-6 w-full"
            disabled={Boolean(updatingItemId)}
            onClick={orderCart}
          />
        </aside>
      </SectionContainer>

      {isCheckoutOpen && (
        <OrderCheckoutModal
          isOpen={isCheckoutOpen}
          onClose={() => setIsCheckoutOpen(false)}
          profile={profile}
          items={cartItems}
          mode="cart"
          onOrdered={handleOrdered}
        />
      )}
    </>
  );
}
