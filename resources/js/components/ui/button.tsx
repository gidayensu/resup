import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import * as React from "react"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "text-nowrap rounded min-h-9 flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-[6px] border transition-all duration-200 focus:outline-none cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-blue-800 text-white border-blue-800 dark:border-blue-900/50 hover:bg-blue-900 dark:hover:bg-blue-800 focus:ring-blue-500 cursor-pointer",
        outline: "bg-transparent text-blue-800 dark:text-blue-400 border-blue-800 dark:border-blue-900/50 hover:bg-blue-800/20 dark:hover:bg-blue-900/30 focus:ring-blue-800 cursor-pointer",
        secondary: "bg-card text-foreground/80 dark:text-foreground/90 border-border hover:bg-muted focus:ring-blue-500 cursor-pointer",
        danger: "bg-red-600 text-white border-red-600 hover:bg-red-700 focus:ring-red-500 cursor-pointer",
        success: "bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500 cursor-pointer",
        success_outline: "bg-transparent text-green-800 dark:text-green-400 border-green-800 dark:border-green-900/50 hover:bg-green-50 dark:hover:bg-green-900/20 focus:ring-green-800 cursor-pointer",
        disabled: "bg-muted text-muted-foreground/80 border-border cursor-not-allowed",
        danger_outline: " items-center gap-1 px-2 py-1 text-xs font-medium text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/30 rounded-sm hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors cursor-pointer",
        danger_outline_2: "bg-transparent text-red-600 dark:text-red-400 border-red-600 dark:border-red-900/50 hover:bg-red-50 dark:hover:bg-red-900/20 focus:red-600 cursor-pointer",
        warning: "bg-orange-600 text-white border-orange-600 hover:bg-orange-700 focus:ring-orange-500 cursor-pointer",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 rounded-md px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
        icon: "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
