import {
  ToastAction as ToastActionPrimitive,
  ToastClose as ToastClosePrimitive,
  ToastDescription as ToastDescriptionPrimitive,
  Toast as ToastPrimitive,
  ToastRegion as ToastRegionPrimitive,
  ToastTitle as ToastTitlePrimitive,
  createToaster as createToasterPrimitive,
} from "@ui-sdk/react/toast";
import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";
import { cn } from "cn";
import type { ComponentProps } from "react";

import { Button } from "#/components/ui/button.tsx";

const LONG_ENOUGH_TO_UNDO = 8000;

const createToaster = () =>
  createToasterPrimitive({ duration: LONG_ENOUGH_TO_UNDO });

/**
 * One message at a time, above the element marked `[anchor-name:--toast]`. A browser without anchors shows it at the top.
 */
const ToastRegion = ({
  className,
  ...props
}: ComponentProps<typeof ToastRegionPrimitive>) => (
  <ToastRegionPrimitive
    aria-label="Messages"
    className={cn(
      "pt-safe-2 inset-x-4 top-0 bottom-auto mx-auto w-fit [position-anchor:--toast] supports-[anchor-name:--toast]:top-auto supports-[anchor-name:--toast]:right-[anchor(right)] supports-[anchor-name:--toast]:bottom-[anchor(top)] supports-[anchor-name:--toast]:left-[anchor(left)] supports-[anchor-name:--toast]:pt-0",
      className
    )}
    maxVisible={1}
    {...props}
  />
);

const variants = cva(
  "bg-popover text-popover-foreground border-input flex rounded-xl border shadow-lg transition-opacity select-none data-ending-style:opacity-0 data-starting-style:opacity-0",
  {
    defaultVariants: { variant: "line" },
    variants: {
      variant: {
        card: "short:max-w-2xl max-w-md flex-col gap-3 p-4 **:data-[slot=toast-title]:text-lg **:data-[slot=toast-title]:font-semibold",
        line: "items-center gap-2 p-1 pl-4",
      },
    },
  }
);

/** A `line` has its button beside its text. A `card` has a few sentences, and its buttons below. */
const Toast = ({
  className,
  variant,
  ...props
}: ComponentProps<typeof ToastPrimitive> & VariantProps<typeof variants>) => (
  <ToastPrimitive className={cn(variants({ variant }), className)} {...props} />
);

const ToastTitle = ({
  className,
  ...props
}: ComponentProps<typeof ToastTitlePrimitive>) => (
  <ToastTitlePrimitive className={cn("min-w-0", className)} {...props} />
);

const ToastDescription = ({
  className,
  ...props
}: ComponentProps<typeof ToastDescriptionPrimitive>) => (
  <ToastDescriptionPrimitive
    className={cn("text-muted-foreground whitespace-pre-line", className)}
    {...props}
  />
);

const ToastAction = (props: ComponentProps<typeof ToastActionPrimitive>) => (
  <ToastActionPrimitive
    render={<Button className="underline" variant="ghost" />}
    {...props}
  />
);

const ToastClose = (props: ComponentProps<typeof ToastClosePrimitive>) => (
  <ToastClosePrimitive render={<Button variant="ghost" />} {...props} />
);

export {
  createToaster,
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastRegion,
  ToastTitle,
};
