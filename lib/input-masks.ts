import type { HTMLAttributes } from "react";

export interface InputMaskConfig<T = string> {
  placeholder: string;
  maxLength: number;
  inputMode: HTMLAttributes<HTMLInputElement>["inputMode"];
  format: (value: string | number | readonly string[] | undefined) => string;
  parse: (formatted: string) => T;
}

function onlyDigits(value: string): string {
  return value.replace(/\D/g, "");
}

function applyPattern(digits: string, pattern: string): string {
  let result = "";
  let digitIndex = 0;

  for (const char of pattern) {
    if (digitIndex >= digits.length) break;
    if (char === "0") {
      result += digits[digitIndex++];
    } else {
      result += char;
    }
  }

  return result;
}

const brlNumberFormatter = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const INPUT_MASKS = {
  currency: {
    placeholder: "0,00",
    maxLength: 14,
    inputMode: "numeric" as const,
    format(value) {
      if (value === undefined || value === null || value === "") return "";
      if (typeof value === "number") {
        return Number.isFinite(value) ? brlNumberFormatter.format(value) : "";
      }
      const digits = onlyDigits(String(value));
      if (!digits) return "";
      const numeric = Number(digits) / 100;
      return brlNumberFormatter.format(numeric);
    },
    parse(formatted) {
      const digits = onlyDigits(formatted);
      if (!digits) return 0;
      return Number(digits) / 100;
    },
  } satisfies InputMaskConfig<number>,

  integer: {
    placeholder: "0",
    maxLength: 9,
    inputMode: "numeric" as const,
    format(value) {
      if (value === undefined || value === null || value === "") return "";
      const digits = onlyDigits(String(value));
      return digits ? String(Number(digits)) : "";
    },
    parse(formatted) {
      const digits = onlyDigits(formatted);
      return digits ? Number(digits) : 0;
    },
  } satisfies InputMaskConfig<number>,

  cpf: {
    placeholder: "000.000.000-00",
    maxLength: 14,
    inputMode: "numeric" as const,
    format(value) {
      if (value === undefined || value === null) return "";
      return applyPattern(onlyDigits(String(value)).slice(0, 11), "000.000.000-00");
    },
    parse(formatted) {
      return onlyDigits(formatted).slice(0, 11);
    },
  } satisfies InputMaskConfig<string>,

  phone: {
    placeholder: "(00) 00000-0000",
    maxLength: 15,
    inputMode: "tel" as const,
    format(value) {
      if (value === undefined || value === null) return "";
      const digits = onlyDigits(String(value)).slice(0, 11);
      const pattern = digits.length > 10 ? "(00) 00000-0000" : "(00) 0000-0000";
      return applyPattern(digits, pattern);
    },
    parse(formatted) {
      return onlyDigits(formatted).slice(0, 11);
    },
  } satisfies InputMaskConfig<string>,

  cep: {
    placeholder: "00000-000",
    maxLength: 9,
    inputMode: "numeric" as const,
    format(value) {
      if (value === undefined || value === null) return "";
      return applyPattern(onlyDigits(String(value)).slice(0, 8), "00000-000");
    },
    parse(formatted) {
      return onlyDigits(formatted).slice(0, 8);
    },
  } satisfies InputMaskConfig<string>,
} as const;

export type InputMaskName = keyof typeof INPUT_MASKS;
export type InputMaskValue<M extends InputMaskName> = ReturnType<
  (typeof INPUT_MASKS)[M]["parse"]
>;
