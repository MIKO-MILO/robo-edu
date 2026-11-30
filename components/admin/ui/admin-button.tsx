/**
 * AdminButton — re-export of Button with neo={false} as the default.
 *
 * Use this inside all admin panel components instead of importing Button
 * directly from components/ui/button, so admin buttons never get the
 * neo-brutalist hard shadow / border unless explicitly requested.
 *
 * The original Button in components/ui/button.tsx is NOT changed, ensuring
 * the guest-facing UI keeps its neo=true default.
 */

import * as React from "react";
import { Button, type ButtonProps, buttonVariants } from "@/components/ui/button";

export type AdminButtonProps = ButtonProps;

const AdminButton = React.forwardRef<HTMLButtonElement, AdminButtonProps>(
  ({ neo = false, ...props }, ref) => {
    return <Button ref={ref} neo={neo} {...props} />;
  }
);
AdminButton.displayName = "AdminButton";

export { AdminButton, buttonVariants };
