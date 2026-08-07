import { EventsInitializer } from "@/components/events/EventsInitializer";
import { ProductivityInitializer } from "@/components/widgets/ProductivityInitializer";
import { CommandPalette } from "@/components/command/CommandPalette";
import { EventDialog } from "@/components/events/EventDialog";

export default function CalendarGroupLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <EventsInitializer />
      <ProductivityInitializer />
      <CommandPalette />
      <EventDialog />
      {children}
    </>
  );
}
