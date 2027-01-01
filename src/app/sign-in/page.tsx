import type { Metadata } from "next";
import { SignInClient } from "@/components/sign-in-client";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Alder multi-currency account workspace.",
};

export default function SignInPage() {
  return <SignInClient />;
}
