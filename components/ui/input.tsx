"use client"

import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"

import { cn } from "@/lib/utils"
import { BaseUIEvent } from "@base-ui/react"

export type InputMask = "currency" | "integer" | "cpf" | "cnpj" | "cep" | "phone"

type MaskConfig = {
  inputMode: React.HTMLAttributes<HTMLInputElement>["inputMode"]
  maxLength?: number
  format: (raw: string) => string
  fromExternal: (value: unknown) => string
}

function formatCentsDigits(digits: string): string {
  const clean = digits.replace(/^0+/, "")
  if (!clean) return ""

  const padded = clean.padStart(3, "0")
  return `${padded.slice(0, -2)}.${padded.slice(-2)}`
}

function formatCurrencyInput(raw: string): string {
  return formatCentsDigits(raw.replace(/\D/g, ""))
}

function formatExternalCurrency(value: unknown): string {
  if (value === undefined || value === null || value === "") {
    return ""
  }

  if (typeof value === "number") {
    return Number.isFinite(value) ? Math.max(0, value).toFixed(2) : ""
  }

  const trimmed = String(value).trim()
  if (!trimmed) return ""

  // Preserva valores já formatados vindos do banco/DTO (ex.: "12", "12.5", "12.50", "12,5")
  if (/^\d+([.,]\d{1,2})?$/.test(trimmed)) {
    const [integerPart, decimalPart = ""] = trimmed.replace(",", ".").split(".")
    const normalizedInt = integerPart.replace(/^0+(?=\d)/, "") || "0"
    return `${normalizedInt}.${decimalPart.padEnd(2, "0")}`
  }

  return formatCurrencyInput(trimmed)
}

function formatInteger(raw: string): string {
  const digits = raw.replace(/\D/g, "")
  if (!digits) return ""
  return digits.replace(/^0+(?=\d)/, "")
}

function formatCpf(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 11)
  if (digits.length <= 3) return digits
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`
  if (digits.length <= 9) {
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`
  }
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`
}

function formatCnpj(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 14)
  if (digits.length <= 2) return digits
  if (digits.length <= 5) return `${digits.slice(0, 2)}.${digits.slice(2)}`
  if (digits.length <= 8) {
    return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5)}`
  }
  if (digits.length <= 12) {
    return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8)}`
  }
  return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8, 12)}-${digits.slice(12)}`
}

function formatCep(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 8)
  if (digits.length <= 5) return digits
  return `${digits.slice(0, 5)}-${digits.slice(5)}`
}

function formatPhone(raw: string): string {
  let digits = raw.replace(/\D/g, "")
  if (digits.length > 11 && digits.startsWith("55")) {
    digits = digits.slice(2)
  }
  digits = digits.slice(0, 11)

  if (!digits) return ""
  if (digits.length <= 2) return `(${digits}`
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}

function toStringValue(value: unknown): string {
  if (value === undefined || value === null) return ""
  return String(value)
}

const INPUT_MASKS: Record<InputMask, MaskConfig> = {
  currency: {
    inputMode: "decimal",
    format: formatCurrencyInput,
    fromExternal: formatExternalCurrency,
  },
  integer: {
    inputMode: "numeric",
    format: formatInteger,
    fromExternal: (value) => formatInteger(toStringValue(value)),
  },
  cpf: {
    inputMode: "numeric",
    maxLength: 14,
    format: formatCpf,
    fromExternal: (value) => formatCpf(toStringValue(value)),
  },
  cnpj: {
    inputMode: "numeric",
    maxLength: 18,
    format: formatCnpj,
    fromExternal: (value) => formatCnpj(toStringValue(value)),
  },
  cep: {
    inputMode: "numeric",
    maxLength: 9,
    format: formatCep,
    fromExternal: (value) => formatCep(toStringValue(value)),
  },
  phone: {
    inputMode: "tel",
    maxLength: 15,
    format: formatPhone,
    fromExternal: (value) => formatPhone(toStringValue(value)),
  },
}

export type InputProps = React.ComponentProps<typeof InputPrimitive> & {
  mask?: InputMask
}

function Input({
  className,
  type,
  mask,
  inputMode,
  maxLength,
  onChange,
  onValueChange,
  ...rest
}: InputProps) {
  const maskConfig = mask ? INPUT_MASKS[mask] : undefined
  const isControlled = "value" in rest
  const { value, defaultValue, ...props } = rest

  const [internalValue, setInternalValue] = React.useState<string>(() =>
    maskConfig ? maskConfig.fromExternal(defaultValue) : ""
  )

  const resolvedType =
    maskConfig && (!type || type === "number") ? "text" : type

  const handleChange = (event: BaseUIEvent<React.ChangeEvent<HTMLInputElement>>) => {
    if (!maskConfig) {
      onChange?.(event)
      return
    }

    const formatted = maskConfig.format(event.target.value)
    event.target.value = formatted
    event.currentTarget.value = formatted

    if (!isControlled) {
      setInternalValue(formatted)
    }

    onChange?.(event)
  }

  const handleValueChange: NonNullable<InputProps["onValueChange"]> = (
    nextValue,
    eventDetails
  ) => {
    if (!maskConfig) {
      onValueChange?.(nextValue, eventDetails)
      return
    }

    const formatted = maskConfig.format(nextValue)

    if (!isControlled) {
      setInternalValue(formatted)
    }

    onValueChange?.(formatted, eventDetails)
  }

  const valueProps = maskConfig
    ? { value: isControlled ? maskConfig.fromExternal(value) : internalValue }
    : isControlled
      ? { value }
      : defaultValue !== undefined
        ? { defaultValue }
        : {}

  return (
    <InputPrimitive
      type={resolvedType}
      data-slot="input"
      inputMode={inputMode ?? maskConfig?.inputMode}
      maxLength={maxLength ?? maskConfig?.maxLength}
      onChange={(e) => handleChange(e)}
      onValueChange={handleValueChange}
      className={cn(
        "h-7 w-full min-w-0 rounded-md border border-input bg-white px-3 py-4! text-[12px]! transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-xs/relaxed file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 md:text-xs/relaxed dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
      {...valueProps}
    />
  )
}

export { Input }