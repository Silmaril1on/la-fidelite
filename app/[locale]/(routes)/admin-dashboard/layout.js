import LinkTabs from "../../components/elements/LinkTabs";

export const metadata = {
  title: "LA Fidelite | Admin Dashboard",
  description: "Manage La Fidelite analytics and hat catalog operations.",
};

const dashboardLinks = [
  {
    id: "admin-create-hat",
    href: "/admin-dashboard/create-hats",
    label: "Create",
    icon: "create",
    panelId: "admin-create-hat-panel",
    ariaLabel: "Create a hat",
  },
  {
    id: "admin-browse-hats",
    href: "/admin-dashboard/update-hats",
    label: "Update",
    icon: "hats",
    panelId: "admin-browse-hats-panel",
    ariaLabel: "Browse hats",
  },
  {
    id: "admin-budget",
    href: "/admin-dashboard/budget",
    label: "Budget",
    icon: "budget",
    panelId: "admin-budget-panel",
    ariaLabel: "View admin dashboard budget",
  },
  {
    id: "admin-orders",
    href: "/admin-dashboard/orders",
    label: "Orders",
    icon: "orders",
    panelId: "admin-orders-panel",
    ariaLabel: "View customer orders",
  },
  {
    id: "task-manager",
    href: "/admin-dashboard/task-manager",
    label: "Tasks",
    icon: "task",
    panelId: "admin-task-manager",
    ariaLabel: "task managet-todo list",
  },
];

const testLinks = [];

const dashboardSections = [
  {
    id: "admin-dashboard-section",
    title: "Dashboard",
    links: dashboardLinks,
  },
  ...(testLinks.length
    ? [
        {
          id: "admin-test-section",
          title: "Test",
          links: testLinks,
        },
      ]
    : []),
];

export default function AdminDashboardLayout({ children }) {
  return (
    <section className="bg-cream w-full p-2 flex grow">
      <div className="flex grow w-full gap-3">
        <div className="sticky top-2 hidden h-[calc(100vh-1rem)] shrink-0 self-start md:block">
          <LinkTabs
            className="h-full"
            links={dashboardLinks}
            sections={dashboardSections}
            ariaLabel="Admin dashboard navigation"
            variant="sidebar"
            collapsible
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-5 md:hidden">
            <LinkTabs
              links={dashboardLinks}
              ariaLabel="Admin dashboard navigation"
            />
          </div>
          <div className="h-full">{children}</div>
        </div>
      </div>
    </section>
  );
}
