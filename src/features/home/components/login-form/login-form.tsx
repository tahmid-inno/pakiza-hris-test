"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import Cookies from "js-cookie";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Fingerprint,
  Loader2,
  Lock,
  User,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { FormError, FormFieldWrapper } from "@/components/shared/FormError";
import { siteInfo } from "@/config/site";
import { loginUser } from "@/features/home/api/home.api";
import { extractAuthCredentials } from "@/features/home/utils/auth.utils";
import {
  loginSchema,
  type LoginFormValues,
} from "@/features/home/schemas/login.schema";
import type { LoginFormProps } from "@/features/home/types/login.types";
import { ApiClientError } from "@/lib/api/axios";
import { useAppDispatch } from "@/store/hooks";
import { setCredentials } from "@/store/slices/auth.slice";

const SECURITY_STANDARDS = ["AES-256", "SOC 2", "GDPR"] as const;

const LoginForm = ({ onSubmit }: LoginFormProps) => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [rememberMe, setRememberMe] = React.useState(true);
  const [showPassword, setShowPassword] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      user_id: "",
      password: "",
    },
  });

  const handleFormSubmit = async (values: LoginFormValues) => {
    setServerError(null);

    try {
      const response = await loginUser(values);
      const { accessToken, refreshToken, areas, companies, user } =
        extractAuthCredentials(response);

      const cookieOptions = {
        ...(rememberMe ? { expires: 7 } : {}),
        sameSite: "lax" as const,
        secure: window.location.protocol === "https:",
      };

      Cookies.set("accessToken", accessToken, cookieOptions);
      if (refreshToken) {
        Cookies.set("refreshToken", refreshToken, cookieOptions);
      }

      dispatch(
        setCredentials({
          user,
          accessToken,
          refreshToken,
          areas,
          companies,
        })
      );
      await onSubmit?.(values);

      router.push(user.redirect_url || "/dashboard");
      router.refresh();
    } catch (error) {
      if (error instanceof ApiClientError || error instanceof Error) {
        setServerError(error.message);
      } else {
        setServerError("Unable to sign in. Please try again.");
      }
    }
  };

  return (
    <div className="w-full max-w-md rounded-3xl bg-linear-to-b from-primary/45 via-primary/25 to-primary/45 p-px shadow-xl shadow-primary/5">
      <Card className="gap-5 rounded-[calc(1.5rem-1px)] bg-card py-7 ring-0 sm:py-8">
        <CardHeader className="items-center justify-items-center gap-2 text-center">
          <div className="flex size-16 items-center justify-center overflow-hidden rounded-2xl border border-border/60 bg-background p-2.5 shadow-sm">
            <Image
              src={siteInfo.logo}
              alt={siteInfo.name}
              width={40}
              height={40}
              className="size-full object-contain"
              priority
            />
          </div>

          <Badge
            variant="secondary"
            className="mt-2 gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-primary"
          >
            <Fingerprint className="size-3" />
            <span>Secure Gateway</span>
          </Badge>

          <CardTitle className="mt-1 text-2xl font-bold tracking-tight text-foreground">
            Welcome back
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground sm:text-sm">
            Enter your credentials to access your workspace
          </CardDescription>
        </CardHeader>

        <CardContent className="gap-4">
          <form
            onSubmit={handleSubmit(handleFormSubmit)}
            noValidate
            className="space-y-4"
          >
            <FormFieldWrapper error={errors.user_id}>
              <Label
                htmlFor="user-id"
                className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
              >
                User ID
              </Label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="user-id"
                  type="text"
                  placeholder="Enter your user ID"
                  autoComplete="username"
                  aria-invalid={Boolean(errors.user_id)}
                  className="h-11 rounded-full pl-10 pr-4"
                  {...register("user_id")}
                />
              </div>
            </FormFieldWrapper>

            <FormFieldWrapper error={errors.password}>
              <div className="flex items-center justify-between">
                <Label
                  htmlFor="password"
                  className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
                >
                  Password
                </Label>
                <Button
                  type="button"
                  variant="link"
                  size="xs"
                  className="h-auto cursor-pointer p-0 text-xs font-medium text-primary"
                >
                  Forgot?
                </Button>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  aria-invalid={Boolean(errors.password)}
                  className="h-11 rounded-full pl-10 pr-11"
                  {...register("password")}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-full text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </Button>
              </div>
            </FormFieldWrapper>

            <div className="flex items-center gap-2 pt-0.5">
              <Checkbox
                id="remember-me"
                checked={rememberMe}
                onCheckedChange={(checked) => setRememberMe(Boolean(checked))}
                className="cursor-pointer rounded-full"
              />
              <Label
                htmlFor="remember-me"
                className="cursor-pointer text-xs font-normal text-muted-foreground"
              >
                Remember me
              </Label>
            </div>

            <FormError error={serverError} />

            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-11 w-full cursor-pointer rounded-xl text-sm font-semibold shadow-md shadow-primary/20"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <span>Sign In to Workspace</span>
                  <ArrowRight className="size-4" />
                </>
              )}
            </Button>
          </form>

          <div className="relative flex items-center gap-3 py-1">
            <Separator className="flex-1" />
            <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              OR
            </span>
            <Separator className="flex-1" />
          </div>

          <Button
            type="button"
            variant="outline"
            className="h-11 w-full cursor-pointer rounded-xl text-sm font-medium"
          >
            <Fingerprint className="size-4 text-primary" />
            <span>Login with Fingerprint</span>
          </Button>
        </CardContent>

        <CardFooter className="justify-center border-t border-border/60 pt-5">
          <div className="flex flex-wrap items-center justify-center gap-5">
            {SECURITY_STANDARDS.map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-wider text-muted-foreground"
              >
                <span className="size-1.5 rounded-full bg-primary/60" />
                {item}
              </span>
            ))}
          </div>
        </CardFooter>
      </Card>
    </div>
  );
};

export default LoginForm;
