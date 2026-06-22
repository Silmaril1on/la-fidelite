import LinkTabs from "../../components/elements/LinkTabs";

export const metadata = {
  title: "LA Fidelite | Dashboard",
  description: "Manage your La Fidelite account, profile, and orders.",
};

const menuLinks = [
  {
    id: "dashboard-profile",
    href: "/dashboard/my-profile",
    label: "Profile",
    icon: "profile",
    ariaLabel: "Open your profile dashboard page",
  },
  {
    id: "dashboard-orders",
    href: "/dashboard/orders",
    label: "Orders",
    icon: "orders",
    ariaLabel: "Open your orders dashboard page",
  },
  {
    id: "dashboard-cart",
    href: "/dashboard/shopping-cart",
    label: "Cart",
    icon: "cart",
    ariaLabel: "Open your cart dashboard page",
  },
  {
    id: "dashboard-favorite",
    href: "/dashboard/favorites",
    label: "Favorites",
    icon: "favorites",
    ariaLabel: "Open your favorites dashboard page",
  },
];

const dashboardSections = [
  {
    id: "dashboard-menu-section",
    title: "Menu",
    links: menuLinks,
  },
];

const mobileLinks = [...menuLinks];

export default function DashboardLayout({ children }) {
  return (
    <section className="bg-cream w-full p-2 flex grow">
      <div className="flex grow w-full gap-3">
        <div className="sticky top-2 hidden h-[calc(100vh-1rem)] shrink-0 self-start md:block">
          <LinkTabs
            className="h-full"
            links={mobileLinks}
            sections={dashboardSections}
            ariaLabel="Dashboard navigation"
            variant="sidebar"
            collapsible
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-5 md:hidden">
            <LinkTabs links={mobileLinks} ariaLabel="Dashboard navigation" />
          </div>
          <div className="h-full">{children}</div>
        </div>
      </div>
    </section>
  );
}
