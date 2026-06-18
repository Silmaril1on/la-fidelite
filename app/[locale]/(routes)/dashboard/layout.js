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
];

const discoverLinks = [
  {
    id: "dashboard-earth",
    href: "/dashboard/my-profile",
    label: "Earth",
    icon: "earth",
    ariaLabel: "Open Earth discovery page",
  },
  {
    id: "dashboard-mart",
    href: "/dashboard/orders",
    label: "Mart",
    icon: "mart",
    ariaLabel: "Open Mart discovery page",
  },
  {
    id: "dashboard-venus",
    href: "/dashboard/my-profile",
    label: "Venus",
    icon: "venus",
    ariaLabel: "Open Venus discovery page",
  },
];

const dashboardSections = [
  {
    id: "dashboard-menu-section",
    title: "Menu",
    links: menuLinks,
  },
  {
    id: "dashboard-discover-section",
    title: "Discover",
    links: discoverLinks,
  },
];

const mobileLinks = [...menuLinks, ...discoverLinks];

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
