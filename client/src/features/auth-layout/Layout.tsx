import { Link, NavLink, Outlet, useNavigate } from "react-router";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarProvider,
  SidebarHeader,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  SidebarTrigger,
  SidebarFooter,
  SidebarMenuAction,
} from "@/components/ui/sidebar";
import {
  Users,
  Folder,
  ChefHat,
  BowlChopsticks,
  Search,
  Home,
  Heart,
  CalendarDays,
  UtensilsCrossed,
  Book,
  Moon,
  Sun,
  Settings,
} from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

function Layout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader className="px-6 pt-6 font-heading font-bold text-xl text-primary">
          <a href="/" className="flex gap-2">
            <Book />
            <span>Cooking Book</span>
          </a>
        </SidebarHeader>
        <SidebarContent className="px-4">
          <SidebarGroup>
            <SidebarGroupLabel>Khám phá</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton render={<NavLink to="/" />}>
                    <Home /> <span>Trang chủ</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton render={<NavLink to="/search" />}>
                    <Search /> <span>Tìm kiếm</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton render={<NavLink to="/recipes" />}>
                    <BowlChopsticks /> <span>Danh sách</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
          {user && (
            <SidebarGroup>
              <SidebarGroupLabel>Kho món</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton render={<NavLink to="/my-recipes" />}>
                      <ChefHat />
                      <span>Công thức của tôi</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton render={<NavLink to="/favorites" />}>
                      <Heart />
                      <span>Yêu thích</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton render={<NavLink to="/meal-plan" />}>
                      <CalendarDays />
                      <span>Thực đơn tuần</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          )}
          {user?.role === "admin" && (
            <SidebarGroup>
              <SidebarGroupLabel>Quản lý</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton render={<NavLink to="/admin/users" />}>
                      <Users /> <span>Người dùng</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      render={<NavLink to="/admin/categories" />}
                    >
                      <Folder />
                      <span>Danh mục</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton render={<NavLink to="/admin/recipes" />}>
                      <UtensilsCrossed />
                      <span>Công thức</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          )}
        </SidebarContent>
        <SidebarFooter>
          {user ? (
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  className="h-fit mb-2"
                  render={<NavLink to={`/users/${user._id}`} />}
                >
                  <div className="flex items-center gap-2">
                    <Avatar size="lg" className="size-12 text-lg">
                      <AvatarFallback>
                        {user.name.trim().charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm">{user.name}</p>
                      <p className="text-muted-foreground">{user.email}</p>
                    </div>
                  </div>
                </SidebarMenuButton>
                <SidebarMenuAction
                  className="mt-1.5 mr-1 size-8"
                  render={
                    <Button variant="ghost" size="icon-lg" onClick={() => navigate("/profile")}>
                      <Settings />
                    </Button>
                  }
                >
                  <Settings />
                </SidebarMenuAction>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  render={
                    <Button variant="destructive" onClick={handleLogout}>
                      Đăng xuất
                    </Button>
                  }
                />
              </SidebarMenuItem>
            </SidebarMenu>
          ) : (
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  render={
                    <Button
                      variant="outline"
                      onClick={() => navigate("/login")}
                    >
                      Đăng nhập
                    </Button>
                  }
                />
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  render={
                    <Button onClick={() => navigate("/register")}>
                      Đăng ký
                    </Button>
                  }
                />
              </SidebarMenuItem>
            </SidebarMenu>
          )}
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="fixed bg-background z-10 h-12 w-full flex items-center border-b p-2 font-medium justify-between print:hidden">
          <div className="flex gap-2">
            <SidebarTrigger />
            <Separator orientation="vertical" />
            <Button
              className="gap-2"
              variant="ghost"
              size="lg"
              aria-label={`Chuyển sang giao diện ${theme === "light" ? "tối" : "sáng"}`}
              aria-pressed={theme === "dark"}
              onClick={toggleTheme}
            >
              {theme === "light" ? <Sun /> : <Moon />}
              <span className="print:hidden">
                {theme === "light" ? "Sáng" : "Tối"}
              </span>
            </Button>
          </div>
        </header>
        <main className="flex-1 mt-12 p-4 md:p-8">
          <Outlet />
        </main>
        <footer className="border-t px-4 py-4 text-center text-xs text-muted-foreground print:hidden">
          <span>
            Các công thức món ăn được lấy từ nhiều nguồn. Bản quyền thuộc về tác
            giả của những món đó
          </span>
          <br />
          <span>
            Bản quyền &copy; {new Date().getFullYear()} thuộc{" "}
            <a
              className="text-primary"
              href="https://github.com/babiabeo/Nhom_5_LTW_CuoiKy"
            >
              Nhóm 5 môn Lập trình Web - PTIT
            </a>
          </span>
          <br />
          <span>Được tạo bởi TypeScript, Vite, React</span>
        </footer>
      </SidebarInset>
    </SidebarProvider>
  );
}

export { Layout };
