import { Link } from "react-router";
import { Button } from "@/components/ui/button";

function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col items-start justify-center gap-3 px-6">
      <h1 className="font-heading text-3xl font-semibold">Không tìm thấy trang</h1>
      <p className="text-muted-foreground">Đường dẫn này không tồn tại.</p>
      <Button nativeButton={false} render={<Link to="/" />}>
        Về trang chủ
      </Button>
    </main>
  );
}

export { NotFoundPage };
