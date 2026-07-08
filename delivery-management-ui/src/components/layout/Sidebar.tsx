import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/lib/store";
import { NavItem } from "@/lib/types";
import { UserRole } from "@/lib/enum/userEnum";
import { LoadingSpinner } from "../common/LoadingSpinner";

interface SidebarProps {
  className?: string;
  navItems: NavItem[];
}

export function Sidebar({ className, navItems }: SidebarProps) {
  const { currentRoute, setCurrentRoute, userContext } = useAppStore();
  const [expandedMenus, setExpandedMenus] = useState<Record<string, boolean>>({});
  const dropdownRefs = useRef<Record<string, HTMLDivElement | null>>({});

  if (!userContext) return <LoadingSpinner />;

  const { scopes, role } = userContext;
  const showProjectManagement = [UserRole.SD, UserRole.PM];

  // const filteredNavItems = navItems
  //   .filter((item): item is NavItem => {
  //     if (!item) return false;
  //     if (item.children && item?.children?.length > 0) {
  //       item.children = item?.children?.filter((child) => {
  //         if (!child) return false;
  //         return child.hasAccess?.(scopes);
  //       });
  //     }
  //     if (!showProjectManagement.includes(role) && item.route === "ProjectManagement") {
  //       return false;
  //     }
  //     return item.hasAccess?.(scopes) ?? true;
  //   });

  const filteredNavItems = navItems
    .map((item) => {
      if (!item.children) return item;

      const filteredChildren = item.children.filter(
        (child) => child.hasAccess?.(scopes) ?? true
      );

      return { ...item, children: filteredChildren };
    })
    .filter((item) => {
      if (!showProjectManagement.includes(role) && item.route === "ProjectManagement") {
        return false;
      }

      if (item.children !== undefined && item.children.length === 0) {
        return false;
      }

      return item.hasAccess?.(scopes) ?? true;
    });

  const toggleMenu = (menu: string) => {
    setExpandedMenus((prev) => {
      const isOpen = !!prev[menu];
      return isOpen ? {} : { [menu]: true };
    });
  };

  const collapseAll = () => {
    setExpandedMenus({});
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const isOutsideAll = Object.values(dropdownRefs.current).every(
        (ref) => ref && !ref.contains(event.target as Node)
      );
      if (isOutsideAll) {
        collapseAll();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className={cn("w-full bg-card border-t", className)}>
      <div className="flex flex-wrap gap-4 px-6 py-2 h-14 items-center shadow-sm bg-white dark:bg-card z-10">
        {filteredNavItems.map((item) => {
          const Icon = item.icon;
          const isExpanded = expandedMenus[item.route] ?? false;

          return (
            <div
              key={item.route}
              className="relative"
              ref={(el) => (dropdownRefs.current[item.route] = el)}
            >
              <Button
                variant={currentRoute === item.route ? "secondary" : "ghost"}
                className="flex items-center gap-2 h-10"
                onClick={() => {
                  if (item.children) {
                    toggleMenu(item.route);
                  } else {
                    setCurrentRoute(item.route);
                    collapseAll();
                  }
                }}
              >
                <Icon className={cn("h-5 w-5", item.iconClassName)} />
                <span className="text-sm font-medium">{item.title}</span>
                {item.children &&
                  (isExpanded ? (
                    <ChevronUp className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  ))}
              </Button>

              {item.children && isExpanded && (
                <div className="absolute left-0 mt-1 bg-popover text-popover-foreground border border-border rounded shadow-md z-20 min-w-[220px]">
                  {item.children.map((child) => {
                    const ChildIcon = child.icon;
                    const isChildExpanded = expandedMenus[child.route] ?? false;

                    return (
                      <div key={child.route} className="relative">
                        <Button
                          variant={
                            currentRoute === child.route ? "secondary" : "ghost"
                          }
                          className="w-full justify-start px-4 py-2 text-sm"
                          onClick={() => {
                            if (child.children) {
                              toggleMenu(child.route);
                            } else {
                              setCurrentRoute(child.route);
                              collapseAll(); // collapse all on selection
                            }
                          }}
                        >
                          <ChildIcon className={cn("h-4 w-4 mr-2", child.iconClassName)} />
                          {child.title}
                          {child.children &&
                            (isChildExpanded ? (
                              <ChevronUp className="h-4 w-4 ml-auto" />
                            ) : (
                              <ChevronDown className="h-4 w-4 ml-auto" />
                            ))}
                        </Button>

                        {child.children && isChildExpanded && (
                          <div className="absolute left-full top-0 ml-1 bg-popover text-popover-foreground border border-border rounded shadow-md z-30 min-w-[220px]">
                            {child.children.map((subChild) => (
                              <Button
                                key={subChild.route}
                                variant={
                                  currentRoute === subChild.route
                                    ? "secondary"
                                    : "ghost"
                                }
                                className="w-full justify-start px-4 py-2 text-sm"
                                onClick={() => {
                                  setCurrentRoute(subChild.route);
                                  collapseAll(); // collapse on sub-item click
                                }}
                              >
                                <subChild.icon
                                  className={cn("h-4 w-4 mr-2", subChild.iconClassName)}
                                />
                                {subChild.title}
                              </Button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
