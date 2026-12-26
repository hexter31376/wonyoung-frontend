import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

type WidgetProps = {
  id?: string;
  title: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
};

export function Widget({ id, title, action, className, children }: WidgetProps) {
  return (
    <Card
      id={id}
      data-lens-panel="surface"
      className={cn(
        "scroll-mt-24 gap-0 rounded-3xl pb-0 outline-offset-2 outline-primary target:outline-2",
        className,
      )}
    >
      <CardHeader className="items-center border-b">
        <CardTitle>
          <h2 className="font-semibold">{title}</h2>
        </CardTitle>
        {action ? <CardAction className="row-span-1 self-center">{action}</CardAction> : null}
      </CardHeader>
      <CardContent className="flex flex-1 flex-col px-0">{children}</CardContent>
    </Card>
  );
}

type WidgetEmptyProps = {
  icon: LucideIcon;
  title: string;
  children: ReactNode;
};

export function WidgetEmpty({ icon: Icon, title, children }: WidgetEmptyProps) {
  return (
    <div className="flex min-h-44 flex-1 flex-col items-center justify-center gap-1 px-6 py-8 text-center">
      <Icon
        aria-hidden="true"
        strokeWidth={1.5}
        className="mb-2 size-7 text-muted-foreground"
      />
      <p className="font-medium">{title}</p>
      <p className="text-muted-foreground">{children}</p>
    </div>
  );
}
