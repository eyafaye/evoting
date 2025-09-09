"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

import { authClient } from "@/lib/auth-client";
import Loader from "@/components/loader";

import { LoginForm } from "./_components/login-form";

export default function LoginPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  React.useEffect(() => {
    if (session && !isPending) {
      switch (session.user.role) {
        case "admin":
          router.push("/a/dashboard");
          break;
        case "org":
          router.push("/o/dashboard");
          break;
        default:
          router.push("/u/dashboard");
      }
    }
  }, [session, router, isPending]);

  if (isPending) return <Loader />;

  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="bg-muted relative hidden lg:block">
        <Image src="/images/ustp.png" alt="USTP" fill objectFit="cover" />
      </div>
      <div className="flex flex-col gap-4 p-6 md:p-10">
        {/* <div className="flex justify-center gap-2 md:justify-start">
          <a href="#" className="flex items-center gap-2 font-medium">
            <div className="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-md">
              <GalleryVerticalEnd className="size-4" />
            </div>
            Acme Inc.
          </a>
        </div> */}
        <div className="mb-10 flex h-full flex-col items-center justify-center gap-2">
          <Image
            src="/images/ustp-logo.png"
            alt="USTP"
            width={100}
            height={100}
            objectFit="cover"
          />
          <div className="w-full max-w-xs">
            <LoginForm />
          </div>
        </div>
      </div>
    </div>
  );
}
