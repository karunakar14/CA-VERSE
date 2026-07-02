import { navGroups, type PageId } from "@/lib/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
} from "@/components/ui/sidebar";

export function AppSidebar({
  activePage,
  onNavigate,
}: {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
}) {
  const renderGroup = (label: string, items: (typeof navGroups)[number]["items"]) => (
    <SidebarGroup key={label}>
      <SidebarGroupLabel className="text-sidebar-foreground/60 uppercase text-[10px] tracking-wider">
        {label}
      </SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.id}>
              <SidebarMenuButton
                isActive={activePage === item.id}
                tooltip={item.title}
                onClick={() => onNavigate(item.id)}
              >
                <item.icon />
                <span>{item.title}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border">
        <div className="flex items-center gap-2 px-2 py-2">
          <div className="h-8 w-8 rounded-md bg-sidebar-primary text-sidebar-primary-foreground grid place-items-center font-bold text-sm shrink-0">
            CA
          </div>
          <div className="flex flex-col leading-tight group-data-[collapsible=icon]:hidden">
            <span className="text-sidebar-foreground font-semibold text-sm">
              Sharma & Associates
            </span>
            <span className="text-sidebar-foreground/60 text-[11px]">Chartered Accountants</span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        {navGroups.map((group) => renderGroup(group.label, group.items))}
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border">
        <div className="flex items-center gap-2 px-2 py-2 group-data-[collapsible=icon]:hidden">
          <div className="h-8 w-8 rounded-full bg-sidebar-accent grid place-items-center text-sidebar-accent-foreground text-xs font-semibold">
            RS
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-sidebar-foreground text-sm font-medium">Rajesh Sharma</span>
            <span className="text-sidebar-foreground/60 text-[11px]">Super Admin</span>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
