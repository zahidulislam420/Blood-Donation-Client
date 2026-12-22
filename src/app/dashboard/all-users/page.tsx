"use client";

import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  UsersRound,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { authenticatedRequest } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

const PAGE_SIZE = 10;

type UserRole = "admin" | "volunteer" | "donor";
type UserStatus = "active" | "blocked";
type StatusFilter = "all" | UserStatus;

interface DashboardUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  status: UserStatus;
  avatar: string | null;
}

interface UserPageData {
  users: DashboardUser[];
  total: number;
  page: number;
  limit: number;
}

type UserUpdate =
  | {
      resource: "status";
      data: { status: UserStatus };
      successMessage: string;
    }
  | {
      resource: "role";
      data: { role: UserRole };
      successMessage: string;
    };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function optionalString(value: unknown): string | null {
  return typeof value === "string" && value ? value : null;
}

function requiredString(
  record: Record<string, unknown>,
  key: string,
  rowIndex: number,
): string {
  const value = record[key];
  if (typeof value !== "string" || !value) {
    throw new Error(`The server returned an invalid user at row ${rowIndex + 1}.`);
  }
  return value;
}

function parseUser(value: unknown, index: number): DashboardUser {
  if (!isRecord(value)) {
    throw new Error(`The server returned an invalid user at row ${index + 1}.`);
  }

  const rawId = value.id ?? value._id;
  const role = value.role;
  const status = value.status;
  if (
    (typeof rawId !== "string" && typeof rawId !== "number") ||
    (role !== "admin" && role !== "volunteer" && role !== "donor") ||
    (status !== "active" && status !== "blocked")
  ) {
    throw new Error(`The server returned an invalid user at row ${index + 1}.`);
  }

  return {
    id: String(rawId),
    email: requiredString(value, "email", index),
    name: requiredString(value, "name", index),
    role,
    status,
    avatar: optionalString(value.avatar) ?? optionalString(value.image),
  };
}

function readNonNegativeInteger(
  value: unknown,
  key: string,
  minimum: number,
): number {
  const parsed =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim()
        ? Number(value)
        : Number.NaN;

  if (!Number.isInteger(parsed) || parsed < minimum) {
    throw new Error(
      `The server returned an invalid ${key} in user pagination information.`,
    );
  }

  return parsed;
}

function parseUserPage(payload: unknown): UserPageData {
  if (!isRecord(payload) || !Array.isArray(payload.data)) {
    throw new Error("The server returned an invalid user list.");
  }

  return {
    users: payload.data.map(parseUser),
    total: readNonNegativeInteger(payload.total, "total", 0),
    page: readNonNegativeInteger(payload.page, "page", 1),
    limit: readNonNegativeInteger(payload.limit, "limit", 1),
  };
}

function getApiErrorMessage(error: unknown, fallback: string): string {
  if (isRecord(error) && isRecord(error.response)) {
    const responseData = error.response.data;
    if (isRecord(responseData)) {
      if (typeof responseData.message === "string" && responseData.message) {
        return responseData.message;
      }
      if (typeof responseData.error === "string" && responseData.error) {
        return responseData.error;
      }
    }
  }

  return error instanceof Error ? error.message : fallback;
}

function isStatusFilter(value: string | null): value is StatusFilter {
  return value === "all" || value === "active" || value === "blocked";
}

function getPageItems(
  totalPages: number,
  currentPage: number,
): Array<number | "start-gap" | "end-gap"> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);
  const items: Array<number | "start-gap" | "end-gap"> = [1];

  if (start > 2) {
    items.push("start-gap");
  }
  for (let pageNumber = start; pageNumber <= end; pageNumber += 1) {
    items.push(pageNumber);
  }
  if (end < totalPages - 1) {
    items.push("end-gap");
  }
  items.push(totalPages);
  return items;
}

function getInitials(name: string, email: string): string {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();

  return initials || email.charAt(0).toUpperCase() || "U";
}

function UserTableSkeleton() {
  return (
    <div role="status" aria-label="Loading users">
      <Table className="min-w-[900px]">
        <TableHeader>
          <TableRow>
            {Array.from({ length: 6 }, (_, index) => (
              <TableHead key={index}>
                <Skeleton className="h-4 w-20" />
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: PAGE_SIZE }, (_, row) => (
            <TableRow key={row}>
              <TableCell>
                <Skeleton className="size-9 rounded-full" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-44" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-32" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-5 w-20 rounded-full" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-5 w-16 rounded-full" />
              </TableCell>
              <TableCell>
                <Skeleton className="ml-auto size-8" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

const ROLE_STYLES: Record<UserRole, string> = {
  admin: "border-primary/25 bg-primary/10 text-primary",
  volunteer:
    "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300",
  donor: "border-border bg-muted text-foreground",
};

const STATUS_STYLES: Record<UserStatus, string> = {
  active:
    "border-green-200 bg-green-50 text-green-700 dark:border-green-900/60 dark:bg-green-950/40 dark:text-green-300",
  blocked: "border-primary/25 bg-primary/10 text-primary",
};

export default function AllUsersPage() {
  const { data: session } = authClient.useSession();
  const [status, setStatus] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const [reloadVersion, setReloadVersion] = useState(0);
  const [pageData, setPageData] = useState<UserPageData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [pendingUserId, setPendingUserId] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    async function loadUsers() {
      try {
        const response = await authenticatedRequest<unknown>({
          method: "GET",
          url: "/api/users",
          params: {
            page,
            limit: PAGE_SIZE,
            ...(status === "all" ? {} : { status }),
          },
        });
        const result = parseUserPage(response.data);
        const totalPages = Math.max(1, Math.ceil(result.total / result.limit));

        if (!isActive) {
          return;
        }
        if (page > totalPages) {
          setPage(totalPages);
          return;
        }

        setPageData(result);
        setLoadError(null);
      } catch (error) {
        if (isActive) {
          setPageData(null);
          setLoadError(
            getApiErrorMessage(error, "Unable to load users. Please try again."),
          );
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadUsers();
    return () => {
      isActive = false;
    };
  }, [page, reloadVersion, status]);

  function reloadUsers() {
    setPageData(null);
    setLoadError(null);
    setIsLoading(true);
    setReloadVersion((version) => version + 1);
  }

  function handleStatusChange(value: string | null) {
    if (!isStatusFilter(value) || value === status) {
      return;
    }

    setPage(1);
    setPageData(null);
    setLoadError(null);
    setIsLoading(true);
    setStatus(value);
  }

  function changePage(nextPage: number, totalPages: number) {
    if (
      isLoading ||
      nextPage < 1 ||
      nextPage > totalPages ||
      nextPage === page
    ) {
      return;
    }

    setPageData(null);
    setLoadError(null);
    setIsLoading(true);
    setPage(nextPage);
  }

  async function updateUser(user: DashboardUser, update: UserUpdate) {
    if (pendingUserId !== null) {
      return;
    }

    setPendingUserId(user.id);
    try {
      await authenticatedRequest({
        method: "PATCH",
        url: `/api/users/${encodeURIComponent(user.id)}/${update.resource}`,
        data: update.data,
      });
      toast.success(update.successMessage);
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Unable to update this user. Please try again."),
      );
    } finally {
      setPendingUserId(null);
      reloadUsers();
    }
  }

  const total = pageData?.total ?? 0;
  const limit = pageData?.limit ?? PAGE_SIZE;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const pageItems = getPageItems(totalPages, page);
  const firstItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const lastItem = Math.min(page * limit, total);
  const currentAdminId =
    session?.user.role === "admin" ? session.user.id : undefined;

  return (
    <section className="mx-auto w-full max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
            Administration
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            All Users
          </h1>
        </div>

        <div className="w-full space-y-2 sm:w-56">
          <Label htmlFor="user-status-filter">Filter by status</Label>
          <Select value={status} onValueChange={handleStatusChange}>
            <SelectTrigger id="user-status-filter" className="w-full">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="blocked">Blocked</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card className="border border-border bg-card shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-foreground">
            Users
          </CardTitle>
          <CardDescription>
            {isLoading
              ? "Loading users..."
              : `${total} ${total === 1 ? "user" : "users"} found`}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <UserTableSkeleton />
          ) : loadError ? (
            <div className="flex flex-col items-center gap-4 px-5 py-12 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <AlertCircle aria-hidden="true" className="size-6" />
              </span>
              <div className="space-y-1">
                <h2 className="font-semibold text-foreground">
                  We couldn&apos;t load users
                </h2>
                <p className="max-w-lg text-sm text-muted-foreground" role="alert">
                  {loadError}
                </p>
              </div>
              <Button type="button" variant="outline" onClick={reloadUsers}>
                Try again
              </Button>
            </div>
          ) : pageData && pageData.users.length > 0 ? (
            <div className="overflow-hidden rounded-b-xl border-t border-border">
              <Table className="min-w-[900px]">
                <TableHeader className="bg-background">
                  <TableRow className="hover:bg-background">
                    <TableHead className="pl-4">Avatar</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="pr-4 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pageData.users.map((user) => {
                    const isCurrentAdmin = user.id === currentAdminId;
                    const initials = getInitials(user.name, user.email);

                    return (
                      <TableRow key={user.id}>
                        <TableCell className="pl-4">
                          <Avatar>
                            {user.avatar && (
                              <AvatarImage src={user.avatar} alt={user.name} />
                            )}
                            <AvatarFallback>{initials}</AvatarFallback>
                          </Avatar>
                        </TableCell>
                        <TableCell className="text-foreground">
                          {user.email}
                        </TableCell>
                        <TableCell className="font-medium text-foreground">
                          {user.name}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={ROLE_STYLES[user.role]}
                          >
                            {user.role}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={STATUS_STYLES[user.status]}
                          >
                            {user.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="pr-4 text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              className={buttonVariants({
                                variant: "ghost",
                                size: "icon",
                                className: "size-8 text-muted-foreground",
                              })}
                              aria-label={`Actions for ${user.name}`}
                              disabled={pendingUserId !== null}
                            >
                              <MoreVertical
                                aria-hidden="true"
                                className="size-4"
                              />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48">
                              {!isCurrentAdmin && user.status === "active" && (
                                <DropdownMenuItem
                                  onClick={() =>
                                    void updateUser(user, {
                                      resource: "status",
                                      data: { status: "blocked" },
                                      successMessage: "User blocked successfully.",
                                    })
                                  }
                                >
                                  Block
                                </DropdownMenuItem>
                              )}
                              {!isCurrentAdmin && user.status === "blocked" && (
                                <DropdownMenuItem
                                  onClick={() =>
                                    void updateUser(user, {
                                      resource: "status",
                                      data: { status: "active" },
                                      successMessage: "User unblocked successfully.",
                                    })
                                  }
                                >
                                  Unblock
                                </DropdownMenuItem>
                              )}
                              {!isCurrentAdmin && user.role === "donor" && (
                                <>
                                  <DropdownMenuItem
                                    onClick={() =>
                                      void updateUser(user, {
                                        resource: "role",
                                        data: { role: "volunteer" },
                                        successMessage:
                                          "User promoted to volunteer successfully.",
                                      })
                                    }
                                  >
                                    Make Volunteer
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() =>
                                      void updateUser(user, {
                                        resource: "role",
                                        data: { role: "admin" },
                                        successMessage:
                                          "User promoted to admin successfully.",
                                      })
                                    }
                                  >
                                    Make Admin
                                  </DropdownMenuItem>
                                </>
                              )}
                              {!isCurrentAdmin && user.role === "volunteer" && (
                                <DropdownMenuItem
                                  onClick={() =>
                                    void updateUser(user, {
                                      resource: "role",
                                      data: { role: "admin" },
                                      successMessage:
                                        "User promoted to admin successfully.",
                                    })
                                  }
                                >
                                  Make Admin
                                </DropdownMenuItem>
                              )}
                              {isCurrentAdmin && (
                                <DropdownMenuItem disabled>
                                  No actions available
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 px-5 py-14 text-center">
              <span className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                <UsersRound aria-hidden="true" className="size-7" />
              </span>
              <h2 className="text-lg font-semibold text-foreground">
                No users found
              </h2>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {isLoading
            ? "Loading results..."
            : `Showing ${firstItem}–${lastItem} of ${total}`}
        </p>
        <nav
          aria-label="User pages"
          className="flex flex-wrap items-center justify-center gap-1 sm:justify-end"
        >
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isLoading || page <= 1 || Boolean(loadError)}
            onClick={() => changePage(page - 1, totalPages)}
          >
            <ChevronLeft aria-hidden="true" />
            Previous
          </Button>
          {pageItems.map((item) =>
            typeof item === "number" ? (
              <Button
                key={item}
                type="button"
                variant={item === page ? "default" : "outline"}
                size="icon"
                aria-label={`Go to page ${item}`}
                aria-current={item === page ? "page" : undefined}
                disabled={isLoading || Boolean(loadError)}
                onClick={() => changePage(item, totalPages)}
              >
                {item}
              </Button>
            ) : (
              <span
                key={item}
                aria-hidden="true"
                className="px-1 text-sm text-muted-foreground"
              >
                ...
              </span>
            ),
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isLoading || page >= totalPages || Boolean(loadError)}
            onClick={() => changePage(page + 1, totalPages)}
          >
            Next
            <ChevronRight aria-hidden="true" />
          </Button>
        </nav>
      </div>
    </section>
  );
}
