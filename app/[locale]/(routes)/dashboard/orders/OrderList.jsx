import Image from "next/image";
import { FiMapPin, FiPackage } from "react-icons/fi";
import SectionContainer from "@/app/[locale]/components/containers/SectionContainer";
import Button from "@/app/[locale]/components/buttons/Button";
import { formatPrice, formatTime } from "@/app/[locale]/lib/utils/helpers";
import {
  getOrderStatusClassName,
  getPaymentStatusClassName,
} from "@/app/[locale]/lib/utils/orderStatus";
import CardContainer from "@/app/[locale]/components/containers/CardContainer";
import { CountryFlags } from "@/app/[locale]/components/elements/CountryFlags";

const getImageSrc = (image) => {
  if (!image) return "";
  if (typeof image === "string") return image;

  return image.sm || image.md || image.lg || "";
};

const StatusBadge = ({ children, type = "order" }) => (
  <span
    className={`rounded-full border px-2.5 py-1 text-[10px] font-black uppercase ${
      type === "payment"
        ? getPaymentStatusClassName(children)
        : getOrderStatusClassName(children)
    }`}
  >
    {children}
  </span>
);

export default function OrderList({
  orders = [],
  title = "Orders",
  subTitle = "Your La Fidelite order history.",
}) {
  if (!orders.length) {
    return (
      <section className="rounded-md bg-primary-bg p-6 text-center">
        <p className="text-xs font-black uppercase text-chino">{title}</p>
        <h1 className="mt-1 text-2xl font-black text-cream">
          No orders found.
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-cream/70">
          When you place an order, it will appear here with delivery and payment
          status.
        </p>
        <Button href="/" text="Continue shopping" className="mt-5" />
      </section>
    );
  }

  return (
    <SectionContainer
      title={title}
      subTitle={subTitle}
      className="rounded-md bg-primary-bg"
      innerLayout="mt-4 space-y-4"
    >
      {orders.map((order) => (
        <CardContainer key={order.id}>
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-chino/25 pb-3">
            <div>
              <p className="text-sm font-black uppercase text-cream">
                Order #{order.id.slice(0, 8)}
              </p>
              <p className="text-xs text-cream/70 leading-none">
                Placed {formatTime(order.created_at)}
              </p>
              <h3 className="text-xl mt-2 font-black ">
                {formatPrice(order.total)}
              </h3>
            </div>
            <div className="flex flex-wrap gap-2">
              <StatusBadge>{order.status}</StatusBadge>
              <StatusBadge type="payment">{order.payment_status}</StatusBadge>
            </div>
          </div>

          <div className="mt-4 grid gap-3 lg:grid-cols-[1fr_18rem]">
            <div className="space-y-3">
              {order.items.map((item) => {
                const imageSrc = getImageSrc(item.hat_image);

                return (
                  <div
                    key={item.id}
                    className="grid grid-cols-[4rem_1fr_auto] items-center gap-3"
                  >
                    <div className="relative flex size-16 items-center justify-center overflow-hidden rounded-sm bg-primary-bg text-gold/70">
                      {imageSrc ? (
                        <Image
                          src={imageSrc}
                          alt={item.hat_name}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      ) : (
                        <FiPackage aria-hidden="true" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">
                        {item.hat_name}
                      </p>
                      <p className="text-xs text-chino">
                        {item.quantity} x {formatPrice(item.unit_price)}
                      </p>
                    </div>
                    <p className="text-sm font-black">
                      {formatPrice(item.total_price)}
                    </p>
                  </div>
                );
              })}
            </div>

            <dl className="space-y-2 rounded-md bg-primary-bg/60 p-3 text-sm">
              <div className="flex flex-col">
                <dt className="text-xs font-black text-chino/80">
                  Recipient Details
                </dt>
                <dd className="mt-3 font-bold uppercase leading-none">
                  {order.customer_name}
                </dd>
                <CountryFlags
                  title
                  data={{ country: order.country, city: order.city }}
                />
                <span className="text-chino text-xs">
                  {order.customer_email}
                </span>
                <span className="text-chino text-xs">
                  {order.customer_phone}
                </span>

                {order.location_url ? (
                  <a
                    href={order.location_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-flex items-start gap-1.5 text-xs text-cream/80 transition-colors hover:text-cream"
                  >
                    <FiMapPin
                      aria-hidden="true"
                      className="mt-0.5 size-3 shrink-0 text-gold"
                    />
                    <span>{order.address}</span>
                  </a>
                ) : (
                  <span className="mt-1 block text-xs text-cream/80">
                    {order.address}
                  </span>
                )}
              </div>
            </dl>
          </div>
        </CardContainer>
      ))}
    </SectionContainer>
  );
}
