"use client"

import Link from "next/link";
import { ArrowUpRight, type LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type QuickActionBaseProps = {
  title: string;
  description: string;
  icon: LucideIcon;
  badge?: string;
  className?: string;
};

type QuickActionLinkProps = QuickActionBaseProps & {
  href: string;
  onClick?: never;
};

type QuickActionButtonProps = QuickActionBaseProps & {
  onClick: () => void;
  href?: never;
};

export type QuickActionCardProps =
  | QuickActionLinkProps
  | QuickActionButtonProps;

export function QuickActionCard(props: QuickActionCardProps) {
  const { title, description, icon: Icon, badge, className } = props;

  const wrapperClassName =
    "group focus-visible:ring-ring block w-full rounded-xl text-left focus-visible:ring-2 focus-visible:outline-none";

  const content = (
    <Card
      className={cn(
        "group-hover:border-primary/50 h-32 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-md",
        className
      )}
    >
      <CardContent className="flex h-full flex-row justify-between gap-4 p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="bg-primary/10 text-primary border-primary/30 group-hover:bg-primary group-hover:text-primary-foreground rounded-lg border p-2.5 transition-colors">
            <Icon className="h-5 w-5" />
          </div>
        </div>

        <div className="space-y-1 flex-1">
          <h3 className="text-base font-semibold tracking-tight">{title}</h3>
          <p className="text-muted-foreground text-sm leading-snug">
            {description}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
            {badge && (
              <span className="bg-muted text-muted-foreground rounded-md px-2 py-0.5 text-[11px] font-medium">
                {badge}
              </span>
            )}
            <ArrowUpRight className="text-muted-foreground group-hover:text-primary h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
      </CardContent>
    </Card>
  );

  if (typeof props.href === "string") {
    return (
      <Link href={props.href} className={wrapperClassName}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={props.onClick}
      className={cn(wrapperClassName, "cursor-pointer")}
    >
      {content}
    </button>
  );
}