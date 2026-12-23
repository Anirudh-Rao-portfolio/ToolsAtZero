import React from "react";
import ConverterPage from "@/components/converter/core/ConverterPage";
import { ConverterConfig } from "@/components/converter/types";

export function createConverterPage(config: ConverterConfig) {
  return function Page() {
    return <ConverterPage config={config} />;
  };
}
