"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { Card } from "@/components/ui/card";
import { loginToArea } from "@/features/home/api/home.api";
import type {
  AuthSessionPayload,
  LoginFormProps,
} from "@/features/home/types/login.types";
import { extractAreaAuthCredentials } from "@/features/home/utils/auth.utils";
import { useAppDispatch } from "@/store/hooks";
import {
  logout,
  setCredentials,
  setWorkspace,
} from "@/store/slices/auth.slice";
import type { AuthArea, AuthCompany } from "@/types/auth";
import CredentialsForm from "./credentials-form";
import WorkspaceForm from "./workspace-form";

const LoginForm = ({ onSubmit }: LoginFormProps) => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [session, setSession] = React.useState<AuthSessionPayload | null>(null);

  const handleLoginSuccess = async (authSession: AuthSessionPayload) => {
    dispatch(
      setCredentials({
        user: authSession.user,
        accessToken: authSession.accessToken,
        refreshToken: authSession.refreshToken,
        areas: authSession.areas,
        companies: authSession.companies,
      })
    );

    await onSubmit?.({
      user_id: authSession.user.user_id_system || authSession.user.user_id,
      password: "",
    });

    setSession(authSession);
  };

  const handleBackToLogin = () => {
    Cookies.remove("accessToken");
    Cookies.remove("refreshToken");
    dispatch(logout());
    setSession(null);
  };

  const handleLaunchWorkspace = async (
    company: AuthCompany,
    area: AuthArea
  ) => {
    if (!session) return;

    const response = await loginToArea({
      area_id: area.id,
      company_id: company.id,
    });
    const { accessToken, refreshToken, compliance } =
      extractAreaAuthCredentials(response);

    const cookieOptions = {
      ...(session.rememberMe ? { expires: 7 } : {}),
      sameSite: "lax" as const,
      secure: window.location.protocol === "https:",
    };

    Cookies.set("accessToken", accessToken, cookieOptions);
    if (refreshToken) {
      Cookies.set("refreshToken", refreshToken, cookieOptions);
    }

    dispatch(
      setWorkspace({
        company,
        area,
        accessToken,
        refreshToken,
        compliance,
      })
    );
    router.push(session.user.redirect_url || "/dashboard");
    router.refresh();
  };

  return (
    <div className="w-full max-w-md rounded-3xl bg-linear-to-b from-primary/45 via-primary/25 to-primary/45 p-px shadow-xl shadow-primary/5">
      <Card className="gap-5 rounded-[calc(1.5rem-1px)] bg-card py-7 ring-0 sm:py-8">
        {session ? (
          <WorkspaceForm
            companies={session.companies}
            areas={session.areas}
            defaultCompanyId={session.user.company_id}
            onBack={handleBackToLogin}
            onLaunch={handleLaunchWorkspace}
          />
        ) : (
          <CredentialsForm onSuccess={handleLoginSuccess} />
        )}
      </Card>
    </div>
  );
};

export default LoginForm;
