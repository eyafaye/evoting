import React from "react";
import { trpc } from "@/utils/trpc";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { EllipsisVertical, Loader2, Trash, User } from "lucide-react";
import { toast } from "sonner";

import { OrganizationRole, UserRole } from "@/lib/enums";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import type { OrganizationsWithDates } from "./organizations-dialog";

interface OrgItemCardProps {
  userId: string;
  userRole: string | null;
  data: OrganizationsWithDates;
}

export default function OrgItemCard({
  data,
  userId,
  userRole,
}: OrgItemCardProps) {
  const qc = useQueryClient();
  const [open, setOpen] = React.useState(false);
  const menuTriggerRef = React.useRef<HTMLButtonElement>(null);
  const [openOrgActions, setOpenOrgActions] = React.useState(false);

  const membership = data.members?.find((m) => m.userId === userId) ?? null;
  const joinedAtLabel = membership?.joinedAt
    ? new Date(membership.joinedAt as unknown as string).toLocaleDateString()
    : undefined;

  const [role, setRole] = React.useState<OrganizationRole>(
    membership?.role ?? "MEMBER"
  );

  const { mutateAsync: mutateAsyncRemove, isPending: isPendingRemoval } =
    useMutation(trpc.organization.members.remove.mutationOptions());

  const { mutateAsync, isPending } = useMutation(
    trpc.organization.members.updateRole.mutationOptions()
  );

  return (
    <div className="flex items-center">
      <div>
        {membership && (
          <Badge className="mb-1">
            {membership.role.charAt(0) + membership.role.slice(1).toLowerCase()}
          </Badge>
        )}
        <h3 className="text-lg font-medium">
          {data.name}{" "}
          <span className="text-muted-foreground">({data.shortName})</span>
        </h3>
        <p className="text-muted-foreground text-sm">{data.description}</p>
        {joinedAtLabel && (
          <p className="text-muted-foreground mt-1 text-xs">
            Joined {joinedAtLabel}
          </p>
        )}
      </div>
      <DropdownMenu open={openOrgActions} onOpenChange={setOpenOrgActions}>
        <DropdownMenuTrigger
          render={
            <Button size="icon" variant="ghost" className="ml-auto">
              <EllipsisVertical />
            </Button>
          }
        />
        <DropdownMenuContent>
          <DropdownMenuItem onClick={() => setOpen(true)}>
            <User />
            Role
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            closeOnClick={false}
            variant="destructive"
            disabled={isPendingRemoval}
            onClick={async () => {
              await mutateAsyncRemove(
                {
                  organizationId: data.id,
                  userId: userId,
                },
                {
                  onSuccess: () => {
                    qc.invalidateQueries({
                      queryKey: trpc.organization.get.byUser.queryKey({
                        userId,
                      }),
                    });
                    qc.invalidateQueries({
                      queryKey: trpc.organization.get.all.queryKey(),
                    });
                    setOpenOrgActions(false);
                    toast.success("Removed from organization");
                  },
                  onError: (error) => {
                    console.error(error);
                    toast.error(error.message);
                  },
                }
              );
            }}
          >
            {isPendingRemoval ? (
              <Loader2 className="animate-spin" />
            ) : (
              <Trash />
            )}
            Remove
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent finalFocus={menuTriggerRef} className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Change role</DialogTitle>
          </DialogHeader>
          <div>
            <Select
              value={role}
              onValueChange={(value: OrganizationRole) => setRole(value)}
              disabled={isPending}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select role" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Role</SelectLabel>
                  <SelectItem
                    value={OrganizationRole.ADMIN}
                    disabled={userRole !== UserRole.ORG}
                  >
                    Admin
                  </SelectItem>
                  <SelectItem value={OrganizationRole.MEMBER}>
                    Member
                  </SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button
              disabled={isPending}
              onClick={async () => {
                await mutateAsync(
                  {
                    organizationId: data.id,
                    userId: userId,
                    role: role,
                  },
                  {
                    onSuccess: () => {
                      qc.invalidateQueries({
                        queryKey: trpc.organization.get.byUser.queryKey({
                          userId,
                        }),
                      });
                      qc.invalidateQueries({
                        queryKey: trpc.organization.get.all.queryKey(),
                      });
                      setOpen(false);
                      toast.success("Role updated succcesfully");
                    },
                    onError: (error) => {
                      console.error(error);
                      toast.error(error.message);
                    },
                  }
                );
              }}
            >
              {isPending && <Loader2 className="animate-spin" />}
              Confirm
            </Button>
            <DialogClose render={<Button variant="outline">Close</Button>} />
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
