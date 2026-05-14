import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DayPicker } from "react-day-picker";

import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

function Calendar({ className, classNames, showOutsideDays = true, ...props }: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-3", className)}
      classNames={{
        months: "flex flex-col md:flex-row gap-6",
        month: "space-y-4",
        caption: "flex justify-center pt-1 relative items-center",
        caption_label: "text-sm font-medium",
        nav: "space-x-1 flex items-center",
        nav_button: cn(
          buttonVariants({ variant: "outline" }),
          "h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100",
        ),
        nav_button_previous: "absolute left-1",
        nav_button_next: "absolute right-1",
        table: "w-full border-separate border-spacing-y-1",
        head_row: "grid grid-cols-7",
        head_cell: "flex h-8 w-10 items-center justify-center rounded-md text-muted-foreground font-normal text-[0.8rem]",
        row: "grid grid-cols-7",
        cell: cn(
          "relative h-10 w-10 p-0 text-center text-sm focus-within:relative focus-within:z-20",
          "[&:has(.day-range-middle)]:bg-gold/25",
          "[&:has(.day-range-start)]:rounded-l-full [&:has(.day-range-start)]:bg-gold/25",
          "[&:has(.day-range-end)]:rounded-r-full [&:has(.day-range-end)]:bg-gold/25",
          "[&:has(.day-range-start.day-range-end)]:rounded-full",
          "[&:has(.day-outside)]:bg-transparent",
        ),
        day: cn(buttonVariants({ variant: "ghost" }), "h-10 w-10 rounded-full p-0 font-normal transition-colors aria-selected:opacity-100"),
        day_selected:
          "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground",
        day_today:
          "border border-gold bg-gold/10 text-primary hover:bg-gold/20 hover:text-primary focus:bg-gold/20 focus:text-primary",
        day_outside:
          "day-outside text-muted-foreground opacity-40 aria-selected:bg-transparent aria-selected:text-muted-foreground aria-selected:opacity-40",
        day_disabled: "text-muted-foreground opacity-50",
        day_range_middle:
          "day-range-middle rounded-none bg-transparent !text-primary hover:bg-transparent hover:!text-primary focus:bg-transparent focus:!text-primary aria-selected:!text-primary",
        day_range_start:
          "day-range-start bg-transparent !text-primary hover:bg-transparent hover:!text-primary focus:bg-transparent focus:!text-primary aria-selected:!text-primary",
        day_range_end:
          "day-range-end bg-primary !text-primary-foreground hover:bg-primary hover:!text-primary-foreground focus:bg-primary focus:!text-primary-foreground",
        day_hidden: "invisible",
        ...classNames,
      }}
      components={{
        IconLeft: ({ ..._props }) => <ChevronLeft className="h-4 w-4" />,
        IconRight: ({ ..._props }) => <ChevronRight className="h-4 w-4" />,
      }}
      {...props}
    />
  );
}
Calendar.displayName = "Calendar";

export { Calendar };
