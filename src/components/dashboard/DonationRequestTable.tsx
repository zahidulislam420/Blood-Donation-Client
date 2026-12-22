"use client";

import Link from "next/link";
import {
  Ban,
  Check,
  Eye,
  LoaderCircle,
  Pencil,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { authenticatedRequest } from "@/lib/api";

export type DonationRequestStatus =
  | "pending"
  | "inprogress"
  | "done"
  | "canceled";

export interface DonationRequest {
  id: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  donationDate: string;
  donationTime: string;
  bloodGroup: string;
  status: DonationRequestStatus;
  donorName?: string | null;
  donorEmail?: string | null;
  requesterName?: string | null;
  requesterEmail?: string | null;
}

export function isDonationRequestStatus(
  value: unknown,
): value is DonationRequestStatus {
  return (
    value === "pending" ||
    value === "inprogress" ||
    value === "done" ||
    value === "canceled"
  );
}

interface DonationRequestTableProps {
  requests: DonationRequest[];
  onChanged: () => void;
  canEdit?: boolean;
  canDelete?: boolean;
  canChangeStatus?: boolean;
  showRequester?: boolean;
}

const STATUS_STYLES: Record<DonationRequestStatus, string> = {
  pending:
    "border-yellow-200 bg-yellow-50 text-yellow-800 dark:border-yellow-900/60 dark:bg-yellow-950/40 dark:text-yellow-300",
  inprogress:
    "border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300",
  done:
    "border-green-200 bg-green-50 text-green-800 dark:border-green-900/60 dark:bg-green-950/40 dark:text-green-300",
  canceled: "border-primary/25 bg-primary/10 text-primary",
};

const STATUS_LABELS: Record<DonationRequestStatus, string> = {
  pending: "Pending",
  inprogress: "In progress",
  done: "Done",
  canceled: "Canceled",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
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

function StatusBadge({ status }: { status: DonationRequestStatus }) {
  return (
    <Badge variant="outline" className={STATUS_STYLES[status]}>
      {STATUS_LABELS[status]}
    </Badge>
  );
}

function ActionLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      title={label}
      className={buttonVariants({
        variant: "outline",
        size: "icon",
        className: "size-8 text-muted-foreground",
      })}
    >
      {children}
    </Link>
  );
}

export default function DonationRequestTable({
  requests,
  onChanged,
  canEdit = true,
  canDelete = true,
  canChangeStatus = true,
  showRequester = false,
}: DonationRequestTableProps) {
  const [requestToDelete, setRequestToDelete] =
    useState<DonationRequest | null>(null);
  const [pendingStatusRequestId, setPendingStatusRequestId] = useState<
    string | null
  >(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const isChangingStatus = pendingStatusRequestId !== null;
  const isActionPending = isChangingStatus || isDeleting;

  async function changeStatus(
    request: DonationRequest,
    status: "done" | "canceled",
  ) {
    setPendingStatusRequestId(request.id);
    try {
      await authenticatedRequest({
        method: "PATCH",
        url: `/api/donation-requests/${encodeURIComponent(request.id)}/status`,
        data: { status },
      });
      toast.success(
        status === "done"
          ? "Donation request marked as done."
          : "Donation request canceled.",
      );
      onChanged();
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Unable to update the donation request."),
      );
    } finally {
      setPendingStatusRequestId(null);
    }
  }

  async function deleteRequest() {
    if (!requestToDelete) {
      return;
    }

    setIsDeleting(true);
    try {
      await authenticatedRequest({
        method: "DELETE",
        url: `/api/donation-requests/${encodeURIComponent(requestToDelete.id)}`,
      });
      toast.success("Donation request deleted.");
      setRequestToDelete(null);
      onChanged();
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Unable to delete the donation request."),
      );
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <>
      <div className="overflow-hidden rounded-xl border border-border">
        <Table className={showRequester ? "min-w-[1250px]" : "min-w-[1100px]"}>
          <TableHeader className="bg-background">
            <TableRow className="hover:bg-background">
              <TableHead className="pl-4">Recipient</TableHead>
              {showRequester && <TableHead>Requester</TableHead>}
              <TableHead>Location</TableHead>
              <TableHead>Donation date</TableHead>
              <TableHead>Time</TableHead>
              <TableHead>Blood group</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Donor information</TableHead>
              <TableHead className="pr-4 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {requests.map((request) => (
              <TableRow key={request.id}>
                <TableCell className="pl-4 font-medium text-foreground">
                  {request.recipientName}
                </TableCell>
                {showRequester && (
                  <TableCell>
                    {request.requesterName || request.requesterEmail ? (
                      <div className="space-y-0.5">
                        <p className="font-medium text-foreground">
                          {request.requesterName || "-"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {request.requesterEmail || "-"}
                        </p>
                      </div>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </TableCell>
                )}
                <TableCell>
                  <span className="text-foreground">
                    {request.recipientDistrict}
                  </span>
                  <span className="text-muted-foreground">
                    , {request.recipientUpazila}
                  </span>
                </TableCell>
                <TableCell>{request.donationDate}</TableCell>
                <TableCell>{request.donationTime}</TableCell>
                <TableCell className="font-semibold text-primary">
                  {request.bloodGroup}
                </TableCell>
                <TableCell>
                  <StatusBadge status={request.status} />
                </TableCell>
                <TableCell>
                  {request.status === "inprogress" ? (
                    <div className="space-y-0.5">
                      <p className="font-medium text-foreground">
                        {request.donorName || "-"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {request.donorEmail || "-"}
                      </p>
                    </div>
                  ) : (
                    <span className="text-slate-400">-</span>
                  )}
                </TableCell>
                <TableCell className="pr-4">
                  <div className="flex items-center justify-end gap-1">
                    {canChangeStatus && request.status === "inprogress" && (
                      <>
                        <Button
                          type="button"
                          size="sm"
                          disabled={isActionPending}
                          onClick={() => void changeStatus(request, "done")}
                        >
                          {pendingStatusRequestId === request.id ? (
                            <LoaderCircle
                              aria-hidden="true"
                              className="animate-spin"
                            />
                          ) : (
                            <Check aria-hidden="true" />
                          )}
                          Done
                        </Button>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          disabled={isActionPending}
                          onClick={() => void changeStatus(request, "canceled")}
                        >
                          {pendingStatusRequestId === request.id ? (
                            <LoaderCircle
                              aria-hidden="true"
                              className="animate-spin"
                            />
                          ) : (
                            <Ban aria-hidden="true" />
                          )}
                          Cancel
                        </Button>
                      </>
                    )}
                    {canEdit && (
                      <ActionLink
                        href={`/dashboard/edit-donation-request/${encodeURIComponent(request.id)}`}
                        label={`Edit request for ${request.recipientName}`}
                      >
                        <Pencil aria-hidden="true" className="size-4" />
                      </ActionLink>
                    )}
                    {canDelete && (
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label={`Delete request for ${request.recipientName}`}
                        title="Delete request"
                        disabled={isActionPending}
                        className="size-8 text-primary hover:bg-primary/10 hover:text-primary"
                        onClick={() => setRequestToDelete(request)}
                      >
                        <Trash2 aria-hidden="true" />
                      </Button>
                    )}
                    <ActionLink
                      href={`/donation-requests/${encodeURIComponent(request.id)}`}
                      label={`View request for ${request.recipientName}`}
                    >
                      <Eye aria-hidden="true" className="size-4" />
                    </ActionLink>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <AlertDialog
        open={Boolean(requestToDelete)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) {
            setRequestToDelete(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete donation request?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this request?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isDeleting}
              onClick={() => setRequestToDelete(null)}
            >
              Keep request
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isDeleting}
              onClick={() => void deleteRequest()}
            >
              {isDeleting ? (
                <>
                  <LoaderCircle
                    aria-hidden="true"
                    className="animate-spin"
                  />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 aria-hidden="true" />
                  Delete request
                </>
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
