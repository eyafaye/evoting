import type React from "react";
import type { Route } from "next";

export type Links = {
  url: Route;
  title: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
}[];
