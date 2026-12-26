"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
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
import { isUnder18, parseBirthDate } from "@/lib/age";
import { copy } from "@/lib/copy";
import { phTodayIsoDate } from "@/lib/ph-time";

const signUpSchema = z
  .object({
    name: z.string().trim().min(1, { error: copy.auth.nameRequired }),
    email: z
      .string()
      .trim()
      .min(1, { error: copy.auth.emailRequired })
      .pipe(z.email({ error: copy.auth.emailInvalid })),
    password: z
      .string()
      .min(1, { error: copy.auth.passwordRequired })
      .min(8, { error: copy.auth.passwordTooShort }),
    confirmPassword: z
      .string()
      .min(1, { error: copy.auth.confirmPasswordRequired })
      .min(8, { error: copy.auth.passwordTooShort }),
    affiliationType: z.enum(["HOUSEHOLD", "SCHOOL", "BARANGAY"]),
    orgLabel: z.string().trim().optional(),
    birthDate: z.iso.date({ error: copy.auth.birthDateRequired }),
    consent: z.boolean(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: copy.auth.passwordMismatch,
  });

type SignUpValues = z.infer<typeof signUpSchema>;

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="text-sm text-destructive">
      {message}
    </p>
  );
}

export function SignUpForm() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const form = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    mode: "all",
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      affiliationType: "HOUSEHOLD",
      orgLabel: "",
      birthDate: "",
      consent: false,
    },
  });
  const birthDate = useWatch({ control: form.control, name: "birthDate" });
  const password = useWatch({ control: form.control, name: "password" });
  const confirmPassword = useWatch({
    control: form.control,
    name: "confirmPassword",
  });
  const affiliationType = useWatch({
    control: form.control,
    name: "affiliationType",
  });
  const passwordMismatch =
    (confirmPassword ?? "").length > 0 && password !== confirmPassword;
  const under18 =
    (birthDate ?? "").length === 10 && isUnder18(parseBirthDate(birthDate));
  const orgLabel =
    affiliationType === "SCHOOL"
      ? copy.field.orgSchool
      : affiliationType === "BARANGAY"
        ? copy.field.orgBarangay
        : copy.field.orgHousehold;
  const orgHint =
    affiliationType === "SCHOOL"
      ? copy.field.orgHintSchool
      : affiliationType === "BARANGAY"
        ? copy.field.orgHintBarangay
        : copy.field.orgHintHousehold;
  const errors = form.formState.errors;
  const confirmError = passwordMismatch
    ? copy.auth.passwordMismatch
    : errors.confirmPassword?.message;

  async function onSubmit(values: SignUpValues) {
    setFormError(null);

    if (values.birthDate > phTodayIsoDate()) {
      setFormError(copy.auth.invalidInput);
      return;
    }

    if (under18 && !values.consent) {
      setFormError(copy.auth.consentRequired);
      return;
    }

    const response = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: values.name,
        email: values.email,
        password: values.password,
        affiliationType: values.affiliationType,
        orgLabel: values.orgLabel || undefined,
        birthDate: values.birthDate,
        consentStatus: under18 ? "PENDING" : undefined,
      }),
    });
    const payload = (await response.json().catch(() => null)) as
      | { error?: string }
      | null;

    if (!response.ok) {
      setFormError(payload?.error ?? copy.auth.invalidInput);
      return;
    }

    const result = await signIn("credentials", {
      email: values.email,
      password: values.password,
      redirect: false,
    });

    if (result?.error) {
      router.push("/sign-in");
      return;
    }

    router.push("/home");
    router.refresh();
  }

  return (
    <Card className="border-border/70 bg-card/85 shadow-lg ring-1 ring-black/5 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-2xl">{copy.nav.signUp}</CardTitle>
        <CardDescription>{copy.brand.tagline}</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="grid gap-4" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="grid gap-2">
            <Label htmlFor="name">{copy.field.name}</Label>
            <Input
              id="name"
              className="h-11"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "nameError" : undefined}
              {...form.register("name")}
            />
            <FieldError id="nameError" message={errors.name?.message} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">{copy.field.email}</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              className="h-11"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "emailError" : undefined}
              {...form.register("email")}
            />
            <FieldError id="emailError" message={errors.email?.message} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">{copy.field.password}</Label>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              className="h-11"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "passwordError" : undefined}
              {...form.register("password")}
            />
            <FieldError id="passwordError" message={errors.password?.message} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="confirmPassword">{copy.field.confirmPassword}</Label>
            <Input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              className="h-11"
              aria-invalid={Boolean(confirmError)}
              aria-describedby={confirmError ? "confirmPasswordError" : undefined}
              {...form.register("confirmPassword")}
            />
            <FieldError id="confirmPasswordError" message={confirmError} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="affiliationType">{copy.field.affiliation}</Label>
            <select
              id="affiliationType"
              className="h-11 w-full rounded-lg border border-input bg-transparent px-2.5 text-base md:text-sm"
              {...form.register("affiliationType")}
            >
              <option value="HOUSEHOLD">{copy.affiliation.household}</option>
              <option value="SCHOOL">{copy.affiliation.school}</option>
              <option value="BARANGAY">{copy.affiliation.barangay}</option>
            </select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="orgLabel">{orgLabel}</Label>
            <Input id="orgLabel" className="h-11" {...form.register("orgLabel")} />
            <p className="text-sm text-muted-foreground">{orgHint}</p>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="birthDate">{copy.field.birthDate}</Label>
            <Input
              id="birthDate"
              type="date"
              max={phTodayIsoDate()}
              className="h-11"
              aria-invalid={Boolean(errors.birthDate)}
              aria-describedby={
                errors.birthDate ? "birthDateHint birthDateError" : "birthDateHint"
              }
              {...form.register("birthDate")}
            />
            <p id="birthDateHint" className="text-sm text-muted-foreground">
              {copy.field.birthDateHint}
            </p>
            <FieldError id="birthDateError" message={errors.birthDate?.message} />
          </div>
          {under18 ? (
            <Label htmlFor="consent" className="items-start gap-3">
              <input
                id="consent"
                type="checkbox"
                className="mt-1 size-4"
                {...form.register("consent")}
              />
              <span>{copy.field.consent}</span>
            </Label>
          ) : null}
          {formError ? (
            <p className="text-sm text-destructive">{formError}</p>
          ) : null}
          <Button
            type="submit"
            className="h-11 w-full"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting ? copy.state.submitting : copy.nav.signUp}
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            {copy.auth.hasAccount}{" "}
            <Link href="/sign-in" className="font-medium text-secondary underline">
              {copy.nav.signIn}
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
