import { cn } from "cn"
import { RiLoader3Line } from "@remixicon/react"

function Spinner({ className, ...props }: React.ComponentProps<typeof RiLoader3Line>) {
  return (
    <RiLoader3Line data-slot="spinner" role="status" aria-label="Loading" className={cn("size-4 animate-spin", className)} {...props} />
  )
}

export { Spinner }
