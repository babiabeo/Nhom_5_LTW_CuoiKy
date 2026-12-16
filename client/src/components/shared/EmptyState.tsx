import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { RiInboxLine, type RemixiconComponentType } from "@remixicon/react";
import { cn } from "cn";

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: RemixiconComponentType;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

export function EmptyState({
  title,
  description,
  icon: Icon = RiInboxLine,
  action,
  className,
}: EmptyStateProps) {
  return (
    <Card className={cn("w-full", className)}>
      <CardContent className="flex flex-col items-center justify-center gap-3 py-10 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <Icon size={24} />
        </span>
        <div className="space-y-1">
          <h2 className="font-heading text-base font-semibold">{title}</h2>
          {description && (
            <p className="max-w-md text-sm text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        {action && (
          <Button variant="secondary" onClick={action.onClick}>
            {action.label}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
