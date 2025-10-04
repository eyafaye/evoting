"use client";

import React from "react";
import { trpc } from "@/utils/trpc";
import { useForm } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { EllipsisVertical, Loader2, Trash, User } from "lucide-react";
import { toast } from "sonner";

import { OrganizationRole, UserRole } from "@/lib/enums";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  type Organization,
  type OrganizationMember,
} from "../../../../../../../../server/prisma/generated/client";

type OrganizationsWithDates = Omit<Organization, "createdAt" | "updatedAt"> & {
  createdAt: string;
  updatedAt: string;
  members: Array<Omit<OrganizationMember, "joinedAt"> & { joinedAt: string }>;
};

interface OrganizationsDialogProps {
  userId: string;
  userRole: string | null;
  open: boolean;
  onOpenChange: (state: boolean) => void;
  menuTriggerRef: React.RefObject<HTMLButtonElement | null>;
}

export default function OrganizationsDialog({
  userId,
  userRole,
  open,
  onOpenChange,
  menuTriggerRef,
}: OrganizationsDialogProps) {
  const [openOrgsDialog, setOpenOrgsDialog] = React.useState(false);

  const {
    data: organizations,
    isLoading: isLoadingOrg,
    isError: isErrorOrg,
  } = useQuery(trpc.organization.get.all.queryOptions());

  const { data, isLoading, isError } = useQuery(
    trpc.organization.get.byUser.queryOptions(
      {
        userId,
      },
      {
        enabled: open,
      }
    )
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent finalFocus={menuTriggerRef}>
        <DialogHeader>
          <DialogTitle>
            User organizations
            {!isError && data && data.length !== 0 && (
              <NestedDialog
                data={organizations}
                isError={isErrorOrg}
                isLoading={isLoadingOrg}
                onOpenChange={setOpenOrgsDialog}
                open={openOrgsDialog}
                userId={userId}
                buttonClassName="ml-1"
              />
            )}
          </DialogTitle>
          <DialogDescription>
            View the organizations the user is a member of
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          {isLoading ? (
            <div className="mx-auto grid h-80 w-full place-items-center">
              <Loader2 className="text-primary animate-spin" />
            </div>
          ) : isError || !data ? (
            <div className="mx-auto grid h-80 w-full place-items-center">
              <p className="text-destructive">Failed to load data</p>
            </div>
          ) : data.length === 0 ? (
            <div className="mx-auto flex h-80 w-full flex-col items-center justify-center gap-2">
              <p className="text-muted-foreground">No organizations found</p>
              <NestedDialog
                data={organizations}
                isError={isErrorOrg}
                isLoading={isLoadingOrg}
                onOpenChange={setOpenOrgsDialog}
                open={openOrgsDialog}
                userId={userId}
              />
            </div>
          ) : (
            <ScrollArea className="max-h-80">
              <div className="flex flex-col gap-2">
                {data.map((organization) => (
                  <OrgItemCard
                    key={organization.id}
                    data={organization}
                    userId={userId}
                    userRole={userRole}
                  />
                ))}
              </div>
            </ScrollArea>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface NestedDialogProps extends React.ComponentProps<typeof DialogContent> {
  data: OrganizationsWithDates[] | undefined;
  isLoading: boolean;
  isError: boolean;
  open: boolean;
  onOpenChange: (state: boolean) => void;
  buttonClassName?: string | undefined;
  userId: string;
}

function NestedDialog({
  open,
  onOpenChange,
  isLoading,
  isError,
  data,
  className,
  buttonClassName,
  userId,
  ...rest
}: NestedDialogProps) {
  const { data: userOrgs } = useQuery(
    trpc.organization.get.byUser.queryOptions({ userId }, { enabled: open })
  );
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger
        render={
          <Button size="sm" variant="outline" className={buttonClassName}>
            Add
          </Button>
        }
      />
      <DialogContent className={cn("sm:max-w-[425px]", className)} {...rest}>
        <DialogHeader>
          <DialogTitle>Add organization</DialogTitle>
        </DialogHeader>
        {isLoading ? (
          <div className="mx-auto grid h-36 w-full place-items-center">
            <Loader2 className="text-primary animate-spin" />
          </div>
        ) : isError || !data ? (
          <div className="mx-auto grid h-36 w-full place-items-center">
            <p className="text-destructive">Failed to load data</p>
          </div>
        ) : data.length === 0 ? (
          <div className="mx-auto grid h-36 w-full place-items-center">
            <p className="text-muted-foreground">No organizations found</p>
          </div>
        ) : (
          <ScrollArea className="max-h-36">
            <div className="flex flex-col">
              {data.map((organization) => (
                <div
                  key={organization.id}
                  className="hover:border-border flex cursor-default items-center rounded-md border border-transparent p-2"
                >
                  <div>
                    <h5 className="text-sm font-medium">
                      {organization.name}{" "}
                      <span className="text-muted-foreground">
                        ({organization.shortName})
                      </span>
                    </h5>
                    <p className="text-muted-foreground text-sm">
                      {organization.description}
                    </p>
                  </div>
                  {userOrgs?.some((o) => o.id === organization.id) ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="ml-auto"
                      disabled
                    >
                      Added
                    </Button>
                  ) : (
                    <AddOrgButton
                      userId={userId}
                      organizationId={organization.id}
                      onOpenChange={onOpenChange}
                    />
                  )}
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
        <DialogFooter>
          <DialogClose render={<Button variant="outline">Close</Button>} />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface AddOrgButtonProps {
  userId: string;
  organizationId: string;
  onOpenChange: (state: boolean) => void;
}

function AddOrgButton({
  userId,
  organizationId,
  onOpenChange,
}: AddOrgButtonProps) {
  const qc = useQueryClient();
  const { mutateAsync, isPending } = useMutation(
    trpc.organization.members.add.mutationOptions()
  );
  return (
    <Button
      variant="ghost"
      size="sm"
      className="ml-auto"
      disabled={isPending}
      onClick={async () => {
        await mutateAsync(
          {
            organizationId: organizationId,
            userId: userId,
          },
          {
            onSuccess: () => {
              qc.invalidateQueries({
                queryKey: trpc.organization.get.byUser.queryKey({ userId }),
              });
              qc.invalidateQueries({
                queryKey: trpc.organization.get.all.queryKey(),
              });
              onOpenChange(false);
              toast.success("Organization added successfully");
            },
            onError: (error) => {
              console.error(error);
              toast.error(error.message);
            },
          }
        );
      }}
    >
      {isPending ? <Loader2 className="animate-spin" /> : "Add"}
    </Button>
  );
}

interface OrgItemCardProps {
  userId: string;
  userRole: string | null;
  data: OrganizationsWithDates;
}

function OrgItemCard({ data, userId, userRole }: OrgItemCardProps) {
  const qc = useQueryClient();
  const [open, setOpen] = React.useState(false);
  const menuTriggerRef = React.useRef<HTMLButtonElement>(null);
  const [openOrgActions, setOpenOrgActions] = React.useState(false);

  const membership = data.members?.[0];
  const roleLabel = membership?.role
    ? membership.role.charAt(0) + membership.role.slice(1).toLowerCase()
    : undefined;
  const joinedAtLabel = membership?.joinedAt
    ? new Date(membership.joinedAt as unknown as string).toLocaleDateString()
    : undefined;

  const [role, setRole] = React.useState<OrganizationRole>(membership.role);

  const { mutateAsync: mutateAsyncRemove, isPending: isPendingRemoval } =
    useMutation(trpc.organization.members.remove.mutationOptions());

  const { mutateAsync, isPending } = useMutation(
    trpc.organization.members.updateRole.mutationOptions()
  );

  return (
    <div className="flex items-center">
      <div>
        {roleLabel && <Badge className="mb-1">{roleLabel}</Badge>}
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
