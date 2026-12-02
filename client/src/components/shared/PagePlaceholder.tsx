interface PagePlaceholderProps {
  title: string;
  description?: string;
}

function PagePlaceholder({ title, description }: PagePlaceholderProps) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-2 px-6 py-12">
      <h1 className="font-heading text-2xl font-bold">{title}</h1>
      {description && <p className="text-muted-foreground">{description}</p>}
    </main>
  );
}

export { PagePlaceholder };
