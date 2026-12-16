import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router";
import type { RemixiconComponentType } from "@remixicon/react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import {
  RiArchiveFill,
  RiArchiveLine,
  RiBookOpenLine,
  RiBowlFill,
  RiBowlLine,
  RiCalendarTodoFill,
  RiCalendarTodoLine,
  RiCloseLine,
  RiCompassDiscoverFill,
  RiCompassDiscoverLine,
  RiFolderFill,
  RiFolderLine,
  RiHeartFill,
  RiHeartLine,
  RiHomeFill,
  RiHomeLine,
  RiLogoutBoxRLine,
  RiMenuLine,
  RiMoonFill,
  RiPencilLine,
  RiRestaurant2Fill,
  RiRestaurant2Line,
  RiRestaurantFill,
  RiRestaurantLine,
  RiSearchFill,
  RiSearchLine,
  RiSettings3Fill,
  RiSettings3Line,
  RiSunFill,
  RiTeamFill,
  RiTeamLine,
  RiUserLine,
} from "@remixicon/react";

interface NavigationItem {
  to: string;
  label: string;
  icon: RemixiconComponentType;
  activeIcon: RemixiconComponentType;
  end?: boolean;
}

interface NavigationGroup {
  label: string;
  icon: RemixiconComponentType;
  activeIcon: RemixiconComponentType;
  items: NavigationItem[];
}

function isNavigationItemActive(pathname: string, item: NavigationItem) {
  return item.end
    ? pathname === item.to
    : pathname === item.to || pathname.startsWith(`${item.to}/`);
}

function NavigationMenuItemLink({
  item,
  pathname,
  compact = false,
}: {
  item: NavigationItem;
  pathname: string;
  compact?: boolean;
}) {
  const isActive = isNavigationItemActive(pathname, item);
  const Icon = isActive ? item.activeIcon : item.icon;

  return (
    <NavigationMenuLink
      render={<NavLink to={item.to} end={item.end} />}
      active={isActive}
      closeOnClick
      className={cn(
        compact
          ? "px-3 py-2 font-medium whitespace-nowrap"
          : "w-full px-3 py-2 font-medium whitespace-nowrap",
        isActive
          ? "bg-primary text-primary-foreground hover:bg-primary/90 focus:bg-primary data-[active=true]:bg-primary data-[active=true]:text-primary-foreground"
          : compact
            ? "bg-transparent text-foreground hover:bg-secondary"
            : "bg-secondary text-secondary-foreground hover:bg-secondary/80",
      )}
    >
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      <span>{item.label}</span>
    </NavigationMenuLink>
  );
}

function NavigationMenuGroup({
  group,
  pathname,
}: {
  group: NavigationGroup;
  pathname: string;
}) {
  const isActive = group.items.some((item) =>
    isNavigationItemActive(pathname, item),
  );
  const Icon = isActive ? group.activeIcon : group.icon;

  return (
    <NavigationMenuItem>
      <NavigationMenuTrigger
        aria-label={group.label}
        className={cn(
          "min-h-[2.7rem] rounded-full px-4 font-semibold",
          isActive
            ? "bg-primary text-primary-foreground hover:bg-primary/90 focus:bg-primary data-popup-open:bg-primary data-popup-open:hover:bg-primary data-open:bg-primary"
            : "bg-secondary text-secondary-foreground hover:bg-secondary/80 data-popup-open:bg-secondary data-popup-open:hover:bg-secondary data-open:bg-secondary",
        )}
      >
        <Icon className="size-4 mr-2" aria-hidden="true" />
        {group.label}
      </NavigationMenuTrigger>
      <NavigationMenuContent className="w-64 min-w-56">
        <ul className="flex list-none flex-col gap-1">
          {group.items.map((item) => (
            <li key={item.to}>
              <NavigationMenuItemLink item={item} pathname={pathname} />
            </li>
          ))}
        </ul>
      </NavigationMenuContent>
    </NavigationMenuItem>
  );
}

function Layout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const userInitial = user?.name.trim().charAt(0).toUpperCase() || "U";

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  const navigationGroups: NavigationGroup[] = [
    {
      label: "Ẩm thực",
      icon: RiBowlLine,
      activeIcon: RiBowlFill,
      items: [
        {
          to: "/",
          label: "Trang chủ",
          icon: RiHomeLine,
          activeIcon: RiHomeFill,
          end: true,
        },
        {
          to: "/recipes",
          label: "Khám phá",
          icon: RiCompassDiscoverLine,
          activeIcon: RiCompassDiscoverFill,
        },
        {
          to: "/search",
          label: "Tra cứu",
          icon: RiSearchLine,
          activeIcon: RiSearchFill,
        },
      ],
    },
    ...(user
      ? [
          {
            label: "Kho món",
            icon: RiArchiveLine,
            activeIcon: RiArchiveFill,
            items: [
              {
                to: "/my-recipes",
                label: "Công thức của tôi",
                icon: RiRestaurant2Line,
                activeIcon: RiRestaurant2Fill,
              },
              {
                to: "/favorites",
                label: "Yêu thích",
                icon: RiHeartLine,
                activeIcon: RiHeartFill,
              },
              {
                to: "/meal-plan",
                label: "Thực đơn tuần",
                icon: RiCalendarTodoLine,
                activeIcon: RiCalendarTodoFill,
              },
            ],
          },
        ]
      : []),
    ...(user?.role === "admin"
      ? [
          {
            label: "Quản lý",
            icon: RiSettings3Line,
            activeIcon: RiSettings3Fill,
            items: [
              {
                to: "/admin/users",
                label: "Người dùng",
                icon: RiTeamLine,
                activeIcon: RiTeamFill,
              },
              {
                to: "/admin/categories",
                label: "Danh mục",
                icon: RiFolderLine,
                activeIcon: RiFolderFill,
              },
              {
                to: "/admin/recipes",
                label: "Công thức",
                icon: RiRestaurantLine,
                activeIcon: RiRestaurantFill,
              },
            ],
          },
        ]
      : []),
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-background print:hidden">
        <div className="mx-auto flex min-h-18 w-full max-w-[1440px] items-center justify-between gap-3 px-4 sm:gap-4 sm:px-8 lg:px-10 max-sm:gap-[0.35rem] max-sm:px-[0.65rem]">
          <div className="flex shrink-0 items-center gap-2">
            <NavLink
              to="/"
              className="flex shrink-0 items-center gap-2.5 font-heading text-lg font-bold tracking-tight text-foreground"
            >
              <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground max-sm:size-8">
                <RiBookOpenLine aria-hidden="true" />
              </span>
              <span className="hidden lg:inline">CookIt</span>
            </NavLink>
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger
                render={
                  <Button
                    variant="secondary"
                    size="icon"
                    className="min-[840px]:hidden"
                    aria-label="Mở menu điều hướng"
                  />
                }
              >
                <RiMenuLine aria-hidden="true" />
              </SheetTrigger>
              <SheetContent
                side="left"
                className="w-[min(20rem,85vw)] rounded-r-2xl border-r border-border bg-background p-0 min-[840px]:hidden"
                showCloseButton={false}
              >
                <SheetHeader className="border-b border-border p-6 pr-16 text-left">
                  <SheetClose
                    render={
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="absolute top-4 right-4"
                        aria-label="Đóng menu"
                      />
                    }
                  >
                    <RiCloseLine aria-hidden="true" />
                  </SheetClose>
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
                      <RiBookOpenLine aria-hidden="true" />
                    </span>
                    <div className="space-y-1">
                      <SheetTitle className="text-lg font-bold">
                        CookIt
                      </SheetTitle>
                      <SheetDescription>
                        Tìm cảm hứng cho bữa ăn tiếp theo.
                      </SheetDescription>
                    </div>
                  </div>
                </SheetHeader>
                <nav
                  aria-label="Menu chính"
                  className="flex-1 space-y-6 overflow-y-auto px-4 py-5"
                >
                  {navigationGroups.map((group) => {
                    const isGroupActive = group.items.some((item) =>
                      isNavigationItemActive(pathname, item),
                    );
                    const GroupIcon = isGroupActive
                      ? group.activeIcon
                      : group.icon;

                    return (
                      <section key={group.label}>
                        <h2 className="flex items-center gap-[0.6rem] px-3 pt-[0.45rem] pb-[0.6rem] text-[0.7rem] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                          <GroupIcon
                            className="size-[1.15rem]"
                            aria-hidden="true"
                          />
                          {group.label}
                        </h2>
                        <ul className="space-y-1">
                          {group.items.map((item) => {
                            const isActive = isNavigationItemActive(
                              pathname,
                              item,
                            );
                            const Icon = isActive ? item.activeIcon : item.icon;

                            return (
                              <li key={item.to}>
                                <NavLink
                                  to={item.to}
                                  end={item.end}
                                  aria-current={isActive ? "page" : undefined}
                                  onClick={() => setMobileMenuOpen(false)}
                                  className={cn(
                                    "flex min-h-[2.8rem] items-center gap-3 rounded-xl px-[0.8rem] py-[0.65rem] text-[0.9rem] font-medium",
                                    isActive
                                      ? "bg-[color-mix(in_oklch,var(--primary)_12%,var(--card))] text-primary"
                                      : "text-foreground hover:bg-muted",
                                    "[&_svg]:size-[1.1rem] [&_svg]:shrink-0",
                                  )}
                                >
                                  <Icon aria-hidden="true" />
                                  <span>{item.label}</span>
                                </NavLink>
                              </li>
                            );
                          })}
                        </ul>
                      </section>
                    );
                  })}
                </nav>
              </SheetContent>
            </Sheet>
          </div>
          <NavigationMenu
            aria-label="Điều hướng chính"
            className="hidden w-full min-w-0 max-w-none flex-1 justify-start overflow-x-auto min-[840px]:flex"
          >
            <NavigationMenuList className="w-full justify-start gap-[0.4rem]">
              {navigationGroups.flatMap((group) =>
                group.label === "Ẩm thực"
                  ? group.items.map((item) => (
                      <NavigationMenuItem key={item.to}>
                        <NavigationMenuItemLink
                          item={item}
                          pathname={pathname}
                          compact
                        />
                      </NavigationMenuItem>
                    ))
                  : [
                      <NavigationMenuGroup
                        key={group.label}
                        group={group}
                        pathname={pathname}
                      />,
                    ],
              )}
            </NavigationMenuList>
          </NavigationMenu>
          <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
            <Button
              variant="secondary"
              size="icon"
              aria-label={`Chuyển sang giao diện ${theme === "light" ? "tối" : "sáng"}`}
              aria-pressed={theme === "dark"}
              onClick={toggleTheme}
            >
              {theme === "light" ? <RiSunFill /> : <RiMoonFill />}
            </Button>
            {user ? (
              <Popover open={accountMenuOpen} onOpenChange={setAccountMenuOpen}>
                <PopoverTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Mở menu tài khoản"
                      title="Tài khoản"
                    >
                      <Avatar>
                        {user.avatarUrl && (
                          <AvatarImage src={user.avatarUrl} alt="" />
                        )}
                        <AvatarFallback className="font-semibold text-primary">
                          {userInitial}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  }
                />
                <PopoverContent
                  align="end"
                  sideOffset={10}
                  className="w-[min(20rem,calc(100vw-1rem))] gap-0 overflow-hidden rounded-2xl p-0"
                >
                  <div className="flex items-center gap-3 border-b border-border p-4">
                    <Avatar size="lg">
                      {user.avatarUrl && (
                        <AvatarImage src={user.avatarUrl} alt="" />
                      )}
                      <AvatarFallback className="font-semibold text-primary">
                        {userInitial}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{user.name}</p>
                      <p className="truncate text-sm text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1 p-2">
                    <Button
                      variant="ghost"
                      className="justify-start"
                      nativeButton={false}
                      render={<NavLink to={`/users/${user._id}`} />}
                      onClick={() => setAccountMenuOpen(false)}
                    >
                      <RiUserLine />
                      Trang cá nhân
                    </Button>
                    <Button
                      variant="ghost"
                      className="justify-start"
                      nativeButton={false}
                      render={<NavLink to="/profile" />}
                      onClick={() => setAccountMenuOpen(false)}
                    >
                      <RiPencilLine />
                      Chỉnh sửa hồ sơ
                    </Button>
                    <Button
                      variant="ghost"
                      className="justify-start text-destructive hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        handleLogout();
                      }}
                    >
                      <RiLogoutBoxRLine />
                      Đăng xuất
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
            ) : (
              <>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => navigate("/login")}
                >
                  Đăng nhập
                </Button>
                <Button size="sm" onClick={() => navigate("/register")}>
                  Đăng ký
                </Button>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="relative flex-1 px-4 pt-24 pb-4 md:px-8 md:pb-8">
        <div className="mx-auto w-full max-w-[1440px] animate-in fade-in slide-in-from-bottom-2 duration-500 [animation-timing-function:cubic-bezier(0.2,0.75,0.25,1)] motion-reduce:animate-none">
          <Outlet />
        </div>
      </main>
      <footer className="border-t border-border bg-card/65 px-4 py-6 text-center text-xs leading-6 text-muted-foreground print:hidden">
        <div className="mx-auto max-w-[1440px]">
          <p>
            Các công thức món ăn được lấy từ nhiều nguồn. Bản quyền thuộc về tác
            giả của những món đó.
          </p>
          <p>
            Bản quyền &copy; {new Date().getFullYear()} thuộc{" "}
            <a
              className="font-medium text-primary hover:underline"
              href="https://github.com/babiabeo/Nhom_5_LTW_CuoiKy"
            >
              Nhóm 5 môn Lập trình Web - PTIT
            </a>
            <span className="mx-2 opacity-40">·</span>
            Được tạo bởi TypeScript, Vite, React
          </p>
        </div>
      </footer>
    </div>
  );
}

export { Layout };
