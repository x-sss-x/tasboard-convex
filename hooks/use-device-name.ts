"use client";

import { useSyncExternalStore } from "react";
import { getDeviceName } from "@/lib/device";

const subscribe = () => () => {};
const getClientSnapshot = () => getDeviceName();
const getServerSnapshot = () => "This device";

export function useDeviceName(): string {
  return useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
}
