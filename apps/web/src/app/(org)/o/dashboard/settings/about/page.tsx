"use client";

import React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function AboutPage() {
  const router = useRouter();
  return (
    <div className="container w-full space-y-2">
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ChevronLeft />
        </Button>
        <h2 className="text-2xl font-bold text-gray-900">About</h2>
      </div>
      <div className="space-y-4">
        <div className="flex flex-col items-center text-center space-y-6">
          <Image
            src="/images/logo.png"
            alt="eBOTO Logo"
            height={150}
            width={150}
            objectFit="cover"
            className="rounded-full"
          />
          <div className="space-y-4 max-w-2xl">
            <h1 className="text-3xl font-bold text-gray-900">eBOTO: Electronic Voting System</h1>
            <p className="text-lg text-gray-700 leading-relaxed">
              Welcome to eBOTO, a modern and secure electronic voting platform designed to make school elections more efficient, transparent, and accessible. Our system ensures a fair and organized voting experience for every student, anytime and anywhere.
            </p>
            <p className="text-lg text-gray-700 leading-relaxed">
              At eBOTO, we believe in the power of technology to promote honesty, equality, and engagement in the electoral process. By eliminating manual counting and paper ballots, eBOTO reduces errors and strengthens trust in results.
            </p>
            <p className="text-lg text-gray-700 leading-relaxed">
              Our goal is to create a safe, user-friendly system that empowers both voters and administrators. Through automation and data security, eBOTO makes every vote count with accuracy and integrity.
            </p>
            <p className="text-lg text-gray-700 leading-relaxed font-semibold">
              Join us in shaping a future where every election is fast, fair, and digital.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
