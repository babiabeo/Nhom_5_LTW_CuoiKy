import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { toast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { USERS_API } from "@/api/user.api";
import { useAuth } from "@/contexts/AuthContext";

function ProfilePage() {
  const { user, updateName, logout } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name ?? "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setName(user?.name ?? "");
  }, [user?.name]);

  const handleUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    if (!name.trim()) {
      setError("Tên không được để trống.");
      return;
    }

    setSaving(true);
    try {
      await updateName(name.trim());
      toast.add({
        type: "success",
        description: "Đã cập nhật hồ sơ.",
      });
    } catch (requestError) {
      setError(
        (requestError as { message?: string })?.message ||
          "Không thể cập nhật hồ sơ.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!password) {
      setError("Nhập mật khẩu để xác nhận xóa tài khoản.");
      return;
    }

    setDeleting(true);
    setError("");
    try {
      await USERS_API.deleteMe(password);
      logout();
      navigate("/login", { replace: true });
    } catch (requestError) {
      setError(
        (requestError as { message?: string })?.message ||
          "Không thể xóa tài khoản.",
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section className="mx-auto w-full max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle>Hồ sơ cá nhân</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <form className="space-y-4" onSubmit={handleUpdate}>
            <div className="space-y-2">
              <Label htmlFor="profile-name">Họ tên</Label>
              <Input
                id="profile-name"
                autoComplete="name"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="profile-email">Email</Label>
              <Input id="profile-email" value={user?.email ?? ""} disabled />
            </div>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <Button type="submit" disabled={saving}>
              {saving ? "Đang lưu..." : "Lưu thay đổi"}
            </Button>
          </form>

          <section className="space-y-3 border-t pt-3">
            <h2 className="font-medium">Xóa tài khoản</h2>
            <p className="text-sm text-muted-foreground">
              Công thức và thực đơn của bạn cũng sẽ bị xóa.
            </p>
            <AlertDialog
              onOpenChange={(open) => {
                if (!open) {
                  setPassword("");
                }
              }}
            >
              <AlertDialogTrigger render={<Button variant="destructive" />}>
                Xóa tài khoản
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Xác nhận xóa tài khoản</AlertDialogTitle>
                  <AlertDialogDescription>
                    Thao tác này không thể hoàn tác. Nhập mật khẩu để tiếp tục.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <div className="space-y-2">
                  <Label htmlFor="delete-password">Mật khẩu</Label>
                  <Input
                    id="delete-password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                </div>
                {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
                <AlertDialogFooter>
                  <AlertDialogCancel disabled={deleting}>Hủy</AlertDialogCancel>
                  <AlertDialogAction
                    variant="destructive"
                    disabled={deleting}
                    onClick={(event) => {
                      event.preventDefault();
                      void handleDelete();
                    }}
                  >
                    {deleting ? "Đang xóa..." : "Xóa tài khoản"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </section>
        </CardContent>
      </Card>
    </section>
  );
}

export { ProfilePage };
