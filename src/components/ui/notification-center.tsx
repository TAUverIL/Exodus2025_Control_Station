import * as React from "react";
import { NotificationType, useNotifications } from "@/lib/store/notifications";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  AlertCircle,
  AlertOctagon,
  AlertTriangle,
  BotMessageSquare,
  Info,
  MessageSquareOff,
  User,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "motion/react";

export function NotificationCenter() {
  const {
    notifications,
    unreadCount,
    filters,
    markAllAsRead,
    clearNotifications,
    removeNotification,
    toggleFilter,
  } = useNotifications();

  const [open, setOpen] = React.useState(false);

  // Filter notifications based on selected filters
  const filteredNotifications = notifications.filter(
    (notification) => filters[notification.type],
  );

  // Get icon based on notification type
  const getIcon = (type: NotificationType) => {
    switch (type) {
      case "info":
        return <Info className="size-4 text-blue-500" />;
      case "warning":
        return <AlertTriangle className="size-4 text-amber-500" />;
      case "critical":
        return <AlertCircle className="size-4 text-rose-500" />;
      case "user":
        return <User className="size-4 text-neutral-500" />;
    }
  };

  // Get color based on notification type
  const getTypeColor = (type: NotificationType) => {
    switch (type) {
      case "info":
        return "dark:text-blue-500 text-blue-700 bg-blue-50 dark:bg-blue-950/30 border-blue-500/20 dark:text-blue-100";
      case "warning":
        return "dark:text-amber-500 text-amber-700 bg-amber-50 dark:bg-amber-950/30 border-amber-500/20 dark:text-amber-100";
      case "critical":
        return "dark:text-rose-500 text-rose-700 bg-rose-50 dark:bg-rose-950/30 border-rose-500/20 dark:text-rose-100";
      case "user":
        return "dark:text-neutral-500 text-neutral-700 bg-neutral-50 dark:bg-neutral-950/30 border-neutral-500/20 dark:text-neutral-100";
    }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <div
          onClick={() => {
            if (unreadCount > 0) {
              markAllAsRead();
            }
          }}
          className="flex cursor-pointer flex-row items-center gap-1.5"
        >
          <BotMessageSquare
            className={"transition hover:text-rose-500 active:scale-90"}
            size={16}
          />
          {unreadCount > 0 && (
            <Badge className="flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 px-3 text-[10px] font-medium text-white">
              {unreadCount > 99 ? "99+" : unreadCount}
            </Badge>
          )}
        </div>
      </SheetTrigger>

      <SheetContent side="left" className="w-[450px] sm:max-w-md">
        <SheetHeader className="border-b pb-3">
          <SheetTitle
            className={
              "flex flex-row items-center gap-2 pb-2 text-xl select-none"
            }
          >
            <BotMessageSquare size={22} />
            Notifications
          </SheetTitle>
          <div className="flex items-center space-x-2 text-sm *:w-full">
            <div
              className={cn(
                "flex items-center space-x-1 rounded-sm border border-neutral-500/30 bg-transparent transition hover:bg-neutral-500/5 active:bg-neutral-500/20",
                filters.user &&
                  "bg-neutral-500/10 hover:bg-neutral-500/10 active:bg-neutral-500/30",
              )}
            >
              <Checkbox
                hidden
                id="filter-user"
                checked={filters.user}
                onCheckedChange={() => toggleFilter("user")}
              />
              <label
                htmlFor="filter-user"
                className="flex h-full w-full cursor-pointer items-center justify-center gap-1.5 px-4 py-2 text-sm select-none"
              >
                <User className="size-3.5 text-neutral-500" /> User
              </label>
            </div>
            <div
              className={cn(
                "flex items-center space-x-1 rounded-sm border border-blue-500/30 bg-transparent transition hover:bg-blue-500/5 active:bg-blue-500/20",
                filters.info &&
                  "bg-blue-500/10 hover:bg-blue-500/10 active:bg-blue-500/30",
              )}
            >
              <Checkbox
                hidden
                id="filter-info"
                checked={filters.info}
                onCheckedChange={() => toggleFilter("info")}
              />
              <label
                htmlFor="filter-info"
                className="flex h-full w-full cursor-pointer items-center justify-center gap-1.5 px-4 py-2 text-sm select-none"
              >
                <Info className="size-3.5 text-blue-500" /> Info
              </label>
            </div>

            <div
              className={cn(
                "flex items-center space-x-1 rounded-sm border border-amber-500/30 bg-transparent transition hover:bg-amber-500/5 active:bg-amber-500/20",
                filters.warning &&
                  "bg-amber-500/10 hover:bg-amber-500/10 active:bg-amber-500/30",
              )}
            >
              <Checkbox
                hidden
                id="filter-warning"
                checked={filters.warning}
                onCheckedChange={() => toggleFilter("warning")}
              />
              <label
                htmlFor="filter-warning"
                className="flex h-full w-full cursor-pointer items-center justify-center gap-1.5 px-4 py-2 text-sm select-none"
              >
                <AlertTriangle className="size-3.5 text-amber-500" /> Warning
              </label>
            </div>

            <div
              className={cn(
                "flex items-center space-x-1 rounded-sm border border-rose-500/30 bg-transparent transition hover:bg-rose-500/5 active:bg-rose-500/20",
                filters.critical &&
                  "bg-rose-500/10 hover:bg-rose-500/10 active:bg-rose-500/30",
              )}
            >
              <Checkbox
                hidden
                id="filter-critical"
                checked={filters.critical}
                onCheckedChange={() => toggleFilter("critical")}
              />
              <label
                htmlFor="filter-critical"
                className="flex w-full cursor-pointer items-center justify-center gap-1.5 px-4 py-2 text-sm select-none"
              >
                <AlertOctagon className="size-3.5 text-rose-500" /> Critical
              </label>
            </div>
          </div>
        </SheetHeader>

        <div className="no-scrollbar h-[calc(100vh-180px)] w-full overflow-y-auto px-4">
          {filteredNotifications.length === 0 ? (
            <div className="text-muted-foreground flex h-32 items-center justify-center text-center select-none">
              No notifications to display
            </div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence mode={"popLayout"}>
                {filteredNotifications.map((notification) => (
                  <motion.div
                    layout
                    key={notification.id}
                    className={cn(
                      "relative max-w-full rounded-md border p-3 wrap-break-word",
                      getTypeColor(notification.type),
                    )}
                  >
                    <Button
                      variant="link"
                      size="icon"
                      className="absolute top-1 right-1 h-6 w-6 opacity-50 hover:opacity-100"
                      onClick={() => removeNotification(notification.id)}
                    >
                      <X className="size-3" />
                    </Button>

                    <div className="mb-1 flex items-center gap-1.5">
                      {getIcon(notification.type)}
                      <span className="text-xs font-medium uppercase">
                        {notification.type}
                      </span>
                      <span className="text-muted-foreground font-mono text-xs">
                        at {format(notification.timestamp, "HH:mm:ss.SSS")}
                      </span>
                    </div>

                    <p className="text-sm">{notification.message}</p>

                    {notification.topic && (
                      <div className="text-muted-foreground mt-1.5 text-xs">
                        Topic:{" "}
                        <code className={"text-mono"}>
                          {notification.topic}
                        </code>
                      </div>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        <SheetFooter className="border-t">
          <Button
            size={"default"}
            onClick={clearNotifications}
            disabled={notifications.length === 0}
          >
            <MessageSquareOff />
            Clear All
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
