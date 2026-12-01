/* eslint-disable react-hooks/refs */
"use client";

import { useEffect, useRef } from "react";

import { Provider } from "react-redux";

import { registerAuthTokenGetter } from "@/lib/api/axios";
import { makeStore, type AppStore } from "./index";

interface ReduxProviderProps {
  children: React.ReactNode;
}

export function ReduxProvider({ children }: ReduxProviderProps) {
  const storeRef = useRef<AppStore | null>(null);

  if (!storeRef.current) {
    storeRef.current = makeStore();
  }

  useEffect(() => {
    registerAuthTokenGetter(
      () => storeRef.current?.getState().auth.accessToken
    );

    return () => {
      registerAuthTokenGetter(null);
    };
  }, []);

  return <Provider store={storeRef.current}>{children}</Provider>;
}
