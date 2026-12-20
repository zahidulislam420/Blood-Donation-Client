"use client";

import * as React from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { cn } from "cn";

function Sheet(props: DialogPrimitive.Root.Props) {
  return <DialogPrimitive.Root {...props} />;
}

function SheetTrigger({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return (
    <DialogPrimitive.Trigger
      data-slot="sheet-trigger"
      className={className}
      {...props}
    />
  );
}

function SheetClose({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return (
    <DialogPrimitive.Close
      data-slot="sheet-close"
      className={className}
      {...props}
    />
  );
}

function SheetContent({
  className,
  side = "right",
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Popup> & {
  side?: "left" | "right";
}) {
  const sideClasses =
    side === "right"
      ? "inset-y-0 right-0 h-full w-[min(22rem,85vw)] border-l data-closed:translate-x-full"
      : "inset-y-0 left-0 h-full w-[min(22rem,85vw)] border-r data-closed:-translate-x-full";

  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop
        data-slot="sheet-overlay"
        className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[1px] transition-opacity data-open:opacity-100 data-closed:opacity-0"
      />
      <DialogPrimitive.Popup
        data-slot="sheet-content"
        className={cn(
          "fixed z-50 flex flex-col overflow-y-auto border-slate-200 bg-white shadow-2xl outline-none transition-transform duration-200 data-open:translate-x-0",
          sideClasses,
          className,
        )}
        {...props}
      />
    </DialogPrimitive.Portal>
  );
}

function SheetTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="sheet-title"
      className={cn("font-semibold text-slate-900", className)}
      {...props}
    />
  );
}

export { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger };
