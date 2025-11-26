"use client";

import React, { useState, useMemo } from "react";
import { trpc } from "@/utils/trpc";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";

interface AddMembersDialogProps {
    organizationId: string;
}

type User = {
    id: string;
    name: string;
    email: string;
    schoolId: string | null;
};

export default function AddMembersDialog({
    organizationId,
}: AddMembersDialogProps) {
    const qc = useQueryClient();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    const { data: users, isLoading: isLoadingUsers } = useQuery({
        ...trpc.user.get.all.queryOptions(),
        enabled: isDialogOpen,
    });

    const { data: orgData } = useQuery({
        ...trpc.organization.get.id.queryOptions({ id: organizationId }),
        enabled: isDialogOpen,
    });

    const { mutateAsync: addMember, isPending: isAdding } = useMutation(
        trpc.organization.members.add.mutationOptions()
    );

    const existingMemberIds = useMemo(() => {
        return new Set(orgData?.members.map((m) => m.userId) || []);
    }, [orgData?.members]);

    const filteredUsers = useMemo(() => {
        if (!users) return [];
        return users
            .filter((user) => !existingMemberIds.has(user.id))
            .filter((user) =>
                searchQuery
                    ? user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    (user.schoolId &&
                        user.schoolId.toLowerCase().includes(searchQuery.toLowerCase()))
                    : true
            );
    }, [users, existingMemberIds, searchQuery]);

    const handleAddMember = async (userId: string) => {
        try {
            await addMember(
                { organizationId, userId },
                {
                    onSuccess: () => {
                        qc.invalidateQueries({
                            queryKey: trpc.organization.get.id.queryKey({
                                id: organizationId,
                            }),
                        });
                        toast.success("Member added successfully");
                    },
                    onError: (error) => {
                        console.error(error);
                        toast.error(error.message);
                    },
                }
            );
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger render={<Button>Add Members</Button>} />
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Add Members</DialogTitle>
                    <DialogDescription>
                        Search and add registered users to this organization.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                    <Input
                        placeholder="Search by name or school ID..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <ScrollArea className="h-96">
                        {isLoadingUsers ? (
                            <div className="flex items-center justify-center py-8">
                                <div className="text-muted-foreground">Loading users...</div>
                            </div>
                        ) : filteredUsers.length === 0 ? (
                            <div className="flex items-center justify-center py-8">
                                <div className="text-muted-foreground">
                                    {searchQuery ? "No users found matching your search." : "No users available to add."}
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {filteredUsers.map((user) => (
                                    <div
                                        key={user.id}
                                        className="flex items-center justify-between rounded-lg border p-3"
                                    >
                                        <div className="space-y-1">
                                            <div className="font-medium">{user.name}</div>
                                            <div className="text-sm text-muted-foreground">
                                                {user.email} • {user.schoolId || "No School ID"}
                                            </div>
                                        </div>
                                        <Button
                                            size="sm"
                                            onClick={() => handleAddMember(user.id)}
                                            disabled={isAdding}
                                        >
                                            Add
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </ScrollArea>
                </div>
            </DialogContent>
        </Dialog>
    );
}