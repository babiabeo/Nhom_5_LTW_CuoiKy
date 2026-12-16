import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { useNavigate } from "react-router";
import { RiImageAddLine } from "@remixicon/react";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { USERS_API } from "@/api/user.api";
import { useAuth } from "@/contexts/AuthContext";

const MAX_AVATAR_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_AVATAR_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

function ProfilePage() {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(user?.name ?? "");
  const [selectedAvatar, setSelectedAvatar] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarError, setAvatarError] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setName(user?.name ?? "");
  }, [user?.name]);

  useEffect(() => {
    if (!avatarPreview) return;
    return () => URL.revokeObjectURL(avatarPreview);
  }, [avatarPreview]);

  const handleAvatarChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setSelectedAvatar(null);
    setAvatarPreview(null);

    if (!ALLOWED_AVATAR_TYPES.has(file.type)) {
      setAvatarError("Chỉ chấp nhận ảnh JPG, PNG hoặc WEBP.");
      return;
    }
    if (file.size > MAX_AVATAR_FILE_SIZE) {
      setAvatarError("Ảnh đại diện không được vượt quá 5 MB.");
      return;
    }

    setAvatarError("");
    setError("");
    setSelectedAvatar(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    if (!name.trim()) {
      setError("Tên không được để trống.");
      return;
    }

    setSaving(true);
    try {
      await updateProfile(name.trim(), selectedAvatar ?? undefined);
      setSelectedAvatar(null);
      setAvatarPreview(null);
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

  const profileAvatarUrl = avatarPreview ?? user?.avatarUrl;

  return (
    <section className="mx-auto w-full max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Hồ sơ cá nhân</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <button
              type="button"
              className="group relative mx-auto mb-6 block aspect-square w-4/7 overflow-hidden rounded-full border border-border bg-muted text-left focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary focus-visible:outline-none"
              aria-label={
                profileAvatarUrl ? "Thay đổi ảnh đại diện" : "Chọn ảnh đại diện"
              }
              disabled={saving}
              onClick={() => avatarInputRef.current?.click()}
            >
              <Avatar className="absolute inset-0 size-full rounded-full after:rounded-full">
                {profileAvatarUrl && (
                  <AvatarImage
                    src={profileAvatarUrl}
                    alt=""
                    className="rounded-full object-cover transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transition-none"
                  />
                )}
                <AvatarFallback className="rounded-full bg-muted text-7xl font-semibold text-primary">
                  {user?.name.trim().charAt(0).toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
              <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-full bg-foreground/65 text-background opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none">
                <RiImageAddLine className="size-9" aria-hidden="true" />
                <span className="font-medium">Đổi ảnh đại diện</span>
                <span className="text-sm">Nhấn để chọn ảnh mới</span>
              </span>
            </button>
            <p className="text-xs text-muted-foreground">
              Hỗ trợ định dạng JPG, PNG hoặc WEBP, tối đa 5 MB.
            </p>
            {selectedAvatar && (
              <p className="truncate text-sm text-muted-foreground">
                Đã chọn: {selectedAvatar.name}
              </p>
            )}
            {avatarError && (
              <p role="alert" className="text-sm text-destructive">
                {avatarError}
              </p>
            )}
            <input
              ref={avatarInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              className="sr-only"
              aria-label="Chọn ảnh đại diện"
              disabled={saving}
              onChange={handleAvatarChange}
            />
          </div>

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
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <Button type="submit" disabled={saving}>
              {saving ? "Đang lưu..." : "Lưu thay đổi"}
            </Button>
          </form>

          <section className="space-y-3  pt-3">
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
                {error && (
                  <p role="alert" className="text-sm text-destructive">
                    {error}
                  </p>
                )}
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
