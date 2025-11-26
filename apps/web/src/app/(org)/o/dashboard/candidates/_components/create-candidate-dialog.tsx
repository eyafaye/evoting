import React from "react";
import { trpc } from "@/utils/trpc";
import { useForm } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus, Upload, X } from "lucide-react";
import { toast } from "sonner";
import z from "zod";

import { authClient } from "@/lib/auth-client";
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface CreateCandidateDialogProps {
  organizationId: string;
}

export default function CreateCandidateDialog({
  organizationId,
}: CreateCandidateDialogProps) {
  const [open, setOpen] = React.useState(false);
  const qc = useQueryClient();
  const { mutateAsync } = useMutation(trpc.candidate.create.mutationOptions());
  const [imageFile, setImageFile] = React.useState<File | null>(null);
  const [imagePreview, setImagePreview] = React.useState<string | null>(null);
  const [isUploading, setIsUploading] = React.useState(false);
  const [uploadSuccess, setUploadSuccess] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const form = useForm({
    defaultValues: {
      name: "",
      bio: "",
      yearAndCourse: "",
      studentId: "",
      contact: "",
      imageUrl: "",
    },
    onSubmit: async ({ value }) => {
      let finalImageUrl = value.imageUrl;

      // Upload image if a file was selected
      if (imageFile) {
        setIsUploading(true);
        try {
          const formData = new FormData();
          formData.append("file", imageFile);

          const response = await fetch("http://localhost:3000/api/upload", {
            method: "POST",
            body: formData,
          });

          if (!response.ok) {
            throw new Error("Failed to upload image");
          }

          const result = await response.json();
          finalImageUrl = result.url;
          setUploadSuccess(true);
          toast.success("Image uploaded successfully!");
        } catch (error) {
          console.error("Upload error:", error);
          toast.error("Failed to upload image");
          setIsUploading(false);
          return;
        }
        setIsUploading(false);
      }

      await mutateAsync(
        {
          bio: value.bio,
          name: value.name,
          yearAndCourse: value.yearAndCourse,
          studentId: value.studentId,
          contact: value.contact,
          imageUrl: finalImageUrl,
          organizationId: organizationId,
        },
        {
          onSuccess: () => {
            qc.invalidateQueries({
              queryKey: trpc.candidate.get.byOrganization.queryKey(),
            });
            form.reset();
            setOpen(false);
            setImageFile(null);
            setImagePreview(null);
            setUploadSuccess(false);
            toast.success("Candidate created successfully");
          },
          onError: (error) => {
            console.error(error);
            toast.error(error.message);
          },
        }
      );
    },
    validators: {
      onSubmit: z.object({
        name: z.string().min(1, "Name is required"),
        bio: z.string().min(1, "Bio is required"),
        yearAndCourse: z.string().min(1, "Year and course is required"),
        studentId: z.string().min(1, "Student ID is required"),
        contact: z.string().min(1, "Contact is required"),
        imageUrl: z.string(),
      }),
    },
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button>
            <Plus />
            Add Candidate
          </Button>
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Candidate</DialogTitle>
          <DialogDescription>Add a candidate</DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            void form.handleSubmit();
          }}
          className="flex flex-col space-y-4"
        >
          <form.Field name="name">
            {(field) => (
              <form.Subscribe selector={(state) => state.isSubmitting}>
                {(isSubmitting) => (
                  <div className="flex flex-col gap-2">
                    <Label htmlFor={field.name}>Full Name</Label>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      placeholder="Enter full name"
                      disabled={isSubmitting}
                      autoComplete="name"
                      aria-invalid={field.state.meta.errors.length > 0}
                      onChange={(e) => field.handleChange(e.target.value)}
                    />
                    {field.state.meta.errors.map((error, index) => (
                      <p key={index} className="text-destructive -mt-2 text-xs">
                        {typeof error === "object" && error !== null
                          ? error.message
                          : String(error)}
                      </p>
                    ))}
                  </div>
                )}
              </form.Subscribe>
            )}
          </form.Field>
          <form.Field name="studentId">
            {(field) => (
              <form.Subscribe selector={(state) => state.isSubmitting}>
                {(isSubmitting) => (
                  <div className="flex flex-col gap-2">
                    <Label htmlFor={field.name}>Student ID</Label>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      placeholder="Enter student ID"
                      disabled={isSubmitting}
                      onChange={(e) => field.handleChange(e.target.value)}
                    />
                    {field.state.meta.errors.map((error, index) => (
                      <p key={index} className="text-destructive -mt-2 text-xs">
                        {typeof error === "object" && error !== null
                          ? error.message
                          : String(error)}
                      </p>
                    ))}
                  </div>
                )}
              </form.Subscribe>
            )}
          </form.Field>
          <form.Field name="yearAndCourse">
            {(field) => (
              <form.Subscribe selector={(state) => state.isSubmitting}>
                {(isSubmitting) => (
                  <div className="flex flex-col gap-2">
                    <Label htmlFor={field.name}>Year and Course</Label>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      placeholder="e.g. 3rd Year BSIT"
                      disabled={isSubmitting}
                      onChange={(e) => field.handleChange(e.target.value)}
                    />
                    {field.state.meta.errors.map((error, index) => (
                      <p key={index} className="text-destructive -mt-2 text-xs">
                        {typeof error === "object" && error !== null
                          ? error.message
                          : String(error)}
                      </p>
                    ))}
                  </div>
                )}
              </form.Subscribe>
            )}
          </form.Field>
          <form.Field name="contact">
            {(field) => (
              <form.Subscribe selector={(state) => state.isSubmitting}>
                {(isSubmitting) => (
                  <div className="flex flex-col gap-2">
                    <Label htmlFor={field.name}>Contact</Label>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      placeholder="e.g. Jasaan, No."
                      disabled={isSubmitting}
                      onChange={(e) => field.handleChange(e.target.value)}
                    />
                    {field.state.meta.errors.map((error, index) => (
                      <p key={index} className="text-destructive -mt-2 text-xs">
                        {typeof error === "object" && error !== null
                          ? error.message
                          : String(error)}
                      </p>
                    ))}
                  </div>
                )}
              </form.Subscribe>
            )}
          </form.Field>
          {/* <form.Field name="positionId">
            {(field) => (
              <form.Subscribe selector={(state) => state.isSubmitting}>
                {(isSubmitting) => (
                  <div className="flex w-full flex-col gap-2">
                    <Label htmlFor={field.name}>Select Position</Label>
                    <Select
                      value={field.state.value}
                      onValueChange={(value) => field.handleChange(value)}
                      disabled={isSubmitting || isLoadingPositions}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select a user" />
                      </SelectTrigger>
                      <SelectContent>
                        {positions?.map((position) => (
                          <SelectItem key={position.id} value={position.id}>
                            {position.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {field.state.meta.errors.map((error, index) => (
                      <p key={index} className="text-destructive -mt-2 text-xs">
                        {typeof error === "object" && error !== null
                          ? error.message
                          : String(error)}
                      </p>
                    ))}
                  </div>
                )}
              </form.Subscribe>
            )}
          </form.Field> */}
          <div className="flex flex-col gap-2">
            <Label>Image</Label>
            <div className="flex flex-col gap-2">
              {uploadSuccess && (
                <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                    <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <span className="text-sm text-green-700 font-medium">Image uploaded successfully!</span>
                </div>
              )}
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  className="flex items-center gap-2 bg-gradient-to-r from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 border-blue-200 hover:border-blue-300 transition-all duration-200"
                >
                  <Upload className="h-4 w-4 text-blue-600" />
                  {isUploading ? (
                    <>
                      <Loader2 className="animate-spin h-4 w-4" />
                      Uploading...
                    </>
                  ) : uploadSuccess ? (
                    "Change Image"
                  ) : (
                    "Upload Image"
                  )}
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setImageFile(file);
                      setUploadSuccess(false);
                      const reader = new FileReader();
                      reader.onload = (e) => {
                        setImagePreview(e.target?.result as string);
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                />
                {(imageFile || uploadSuccess) && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setImageFile(null);
                      setImagePreview(null);
                      setUploadSuccess(false);
                      form.setFieldValue("imageUrl", "");
                      if (fileInputRef.current) {
                        fileInputRef.current.value = "";
                      }
                    }}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          </div>
          <form.Field name="bio">
            {(field) => (
              <form.Subscribe selector={(state) => state.isSubmitting}>
                {(isSubmitting) => (
                  <div className="flex flex-col gap-2">
                    <Label htmlFor={field.name}>Bio</Label>
                    <Textarea
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      placeholder="Enter bio"
                      className="max-h-40"
                      disabled={isSubmitting}
                      aria-invalid={field.state.meta.errors.length > 0}
                      onChange={(e) => field.handleChange(e.target.value)}
                    />
                    {field.state.meta.errors.map((error, index) => (
                      <p key={index} className="text-destructive -mt-2 text-xs">
                        {typeof error === "object" && error !== null
                          ? error.message
                          : String(error)}
                      </p>
                    ))}
                  </div>
                )}
              </form.Subscribe>
            )}
          </form.Field>
          <form.Subscribe>
            {(state) => (
              <Button
                variant="outline"
                className="mt-2 ml-auto"
                disabled={form.state.isSubmitting}
              >
                {state.isSubmitting && <Loader2 className="animate-spin" />}
                Add Candidate
              </Button>
            )}
          </form.Subscribe>
        </form>
      </DialogContent>
    </Dialog>
  );
}
