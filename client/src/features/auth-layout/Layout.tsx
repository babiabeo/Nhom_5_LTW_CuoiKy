import { Link, NavLink, Outlet, useNavigate } from "react-router";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";

function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b">
        <div className="mx-auto flex min-h-14 max-w-6xl items-center justify-between gap-4 px-4">
          <Link to="/" className="font-heading font-semibold">
            Sổ tay công thức
          </Link>
          <nav className="flex flex-wrap items-center gap-4 text-sm">
            <NavLink to="/recipes">Công thức</NavLink>
            <NavLink to="/meal-plan">Thực đơn</NavLink>
            <NavLink to="/favorites">Yêu thích</NavLink>
            {user ? (
              <>
                <NavLink to="/profile">Hồ sơ</NavLink>
                {user.role === "admin" && <NavLink to="/admin">Quản trị</NavLink>}
                <Button variant="outline" onClick={handleLogout}>
                  Đăng xuất
                </Button>
              </>
            ) : (
              <>
                <NavLink to="/login">Đăng nhập</NavLink>
                <NavLink to="/register">Đăng ký</NavLink>
              </>
            )}
          </nav>
        </div>
      </header>
      <div className="flex-1">
        <Outlet />
      </div>
      <footer className="border-t px-4 py-4 text-center text-sm text-muted-foreground">
        Sổ tay công thức
      </footer>
    </div>
  );
}

export { Layout };
