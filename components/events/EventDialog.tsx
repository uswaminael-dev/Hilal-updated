"use client";

import { Dialog } from "@/components/shared/Dialog";
import { EventForm } from "./EventForm";
import { useUIStore } from "@/lib/stores/useUIStore";
import { useEventsStore } from "@/lib/stores/useEventsStore";

/**
 * Single dialog instance mounted once at the app shell level. Its
 * content (create vs. edit) is driven entirely by useUIStore's
 * `eventDialog` field, so any component — a day cell, the command
 * palette, an event chip — can open it without prop drilling.
 */
export function EventDialog() {
  const eventDialog = useUIStore((s) => s.eventDialog);
  const closeEventDialog = useUIStore((s) => s.closeEventDialog);
  const createEvent = useEventsStore((s) => s.createEvent);
  const updateEvent = useEventsStore((s) => s.updateEvent);
  const removeEvent = useEventsStore((s) => s.removeEvent);

  const isOpen = eventDialog !== null;
  const isEdit = eventDialog?.mode === "edit";

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) closeEventDialog();
      }}
      title={isEdit ? "Edit event" : "New event"}
      description={isEdit ? undefined : "Add something to your calendar."}
    >
      {eventDialog && (
        <EventForm
          initial={eventDialog.mode === "edit" ? eventDialog.event : { date: eventDialog.date }}
          onSubmit={(values) => {
            if (eventDialog.mode === "edit") {
              updateEvent({ ...eventDialog.event, ...values });
            } else {
              createEvent(values);
            }
            closeEventDialog();
          }}
          onDelete={
            eventDialog.mode === "edit"
              ? () => {
                  removeEvent(eventDialog.event.id);
                  closeEventDialog();
                }
              : undefined
          }
          onCancel={closeEventDialog}
        />
      )}
    </Dialog>
  );
}
