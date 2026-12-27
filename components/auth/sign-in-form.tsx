"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { getSession, signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { copy } from "@/lib/copy";
import { homePathForRole } from "@/lib/home-path";

const signInSchema = z.object({
  email: z.string().trim().pipe(z.email()),
  password: z.string().min(1),
});

type SignInValues = z.infer<typeof signInSchema>;

export function SignInForm() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const form = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: SignInValues) {
    setFormError(null);
    const result = await signIn("credentials", {
      email: values.email,
      password: values.password,
      redirect: false,
    });

    if (result?.error) {
      const knownErrors = new Set<string>([
        copy.auth.invalidCredentials,
        copy.auth.suspended,
        copy.state.error,
      ]);
      setFormError(
        result.error === "CredentialsSignin"
          ? copy.auth.invalidCredentials
          : knownErrors.has(result.error)
            ? result.error
            : copy.state.error,
      );
      return;
    }

    const session = await getSession();
    router.push(session?.user ? homePathForRole(session.user.role) : "/home");
    router.refresh();
  }

  return (
    <Card className="border-border/70 bg-card/85 shadow-lg ring-1 ring-black/5 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-2xl">{copy.nav.signIn}</CardTitle>
        <CardDescription>{copy.brand.tagline}</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="grid gap-4" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="grid gap-2">
            <Label htmlFor="email">{copy.field.email}</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              className="h-11"
              {...form.register("email")}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">{copy.field.password}</Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              className="h-11"
              {...form.register("password")}
            />
          </div>
          {form.formState.errors.email || form.formState.errors.password ? (
            <p className="text-sm text-destructive">{copy.auth.invalidInput}</p>
          ) : null}
          {formError ? (
            <p className="text-sm text-destructive">{formError}</p>
          ) : null}
          <Button
            type="submit"
            className="h-11 w-full"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting ? copy.state.submitting : copy.nav.signIn}
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            {copy.auth.noAccount}{" "}
            <Link href="/sign-up" className="font-medium text-secondary underline">
              {copy.nav.signUp}
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
