import type { ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  View,
  type PressableProps,
} from "react-native";

type Variant = "primary" | "sunrise" | "soft" | "outline" | "danger";
type Size = "sm" | "lg";

type Style = { face: string; ledge: string; label: string; spinner: string };

// Each button is a coloured face sitting on a darker ledge.
// Pressing slides the face down 4px so it covers the ledge.
const VARIANTS: Record<Variant, Style> = {
  primary: {
    face: "bg-milk-blue",
    ledge: "bg-milk-navy",
    label: "text-white",
    spinner: "#FFFFFF",
  },
  sunrise: {
    face: "bg-milk-sun",
    ledge: "bg-milk-amber",
    label: "text-milk-navy",
    spinner: "#142C78",
  },
  soft: {
    face: "bg-milk-foam",
    ledge: "bg-milk-wave",
    label: "text-milk-blue",
    spinner: "#1D3FA8",
  },
  outline: {
    face: "bg-white border-2 border-milk-blue",
    ledge: "bg-milk-blue",
    label: "text-milk-blue",
    spinner: "#1D3FA8",
  },
  danger: {
    face: "bg-milk-red",
    ledge: "bg-milk-maroon",
    label: "text-white",
    spinner: "#FFFFFF",
  },
};

const DISABLED: Style = {
  face: "bg-milk-mist",
  ledge: "bg-milk-mist",
  label: "text-milk-slate",
  spinner: "#4A5A82",
};

const SIZES: Record<Size, { face: string; label: string }> = {
  sm: { face: "min-h-[44px] px-5", label: "text-base" },
  lg: { face: "min-h-[56px] px-7", label: "text-lg" },
};

type BaseProps = Omit<PressableProps, "children" | "className" | "style"> & {
  variant?: Variant;
  /** Layout classes only, such as "mt-4" or "self-start". */
  className?: string;
};

export type ButtonProps = BaseProps & {
  title: string;
  size?: Size;
  icon?: ReactNode;
  loading?: boolean;
};

export function Button({
  title,
  variant = "primary",
  size = "lg",
  icon,
  loading = false,
  disabled,
  className = "",
  ...rest
}: ButtonProps) {
  const v = disabled ? DISABLED : VARIANTS[variant];
  const s = SIZES[size];
  const inactive = Boolean(disabled) || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      {...rest}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      className={`pb-1 ${className}`}
    >
      {({ pressed }) => (
        <>
          <View
            className={`absolute inset-x-0 bottom-0 top-1 rounded-full ${v.ledge}`}
          />
          <View
            className={`flex-row items-center justify-center gap-2 rounded-full py-2 ${s.face} ${v.face} ${
              pressed || disabled ? "translate-y-1" : "translate-y-0"
            }`}
          >
            {loading ? <ActivityIndicator color={v.spinner} /> : icon}
            <Text
              className={`shrink text-center font-button ${s.label} ${v.label}`}
            >
              {title}
            </Text>
          </View>
        </>
      )}
    </Pressable>
  );
}

export type IconButtonProps = BaseProps & {
  icon: ReactNode;
  /** Read aloud by screen readers, since there is no visible text. */
  label: string;
};

export function IconButton({
  icon,
  label,
  variant = "soft",
  disabled,
  className = "",
  ...rest
}: IconButtonProps) {
  const v = disabled ? DISABLED : VARIANTS[variant];

  return (
    <Pressable
      accessibilityRole="button"
      {...rest}
      accessibilityLabel={label}
      accessibilityState={{ disabled: Boolean(disabled) }}
      disabled={disabled}
      className={`w-12 pb-1 ${className}`}
    >
      {({ pressed }) => (
        <>
          <View
            className={`absolute inset-x-0 bottom-0 top-1 rounded-full ${v.ledge}`}
          />
          <View
            className={`h-12 w-12 items-center justify-center rounded-full ${v.face} ${
              pressed || disabled ? "translate-y-1" : "translate-y-0"
            }`}
          >
            {icon}
          </View>
        </>
      )}
    </Pressable>
  );
}

export type TextButtonProps = Omit<BaseProps, "variant"> & { title: string };

export function TextButton({
  title,
  className = "",
  ...rest
}: TextButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      {...rest}
      className={`min-h-[44px] items-center justify-center rounded-full px-5 active:bg-milk-foam disabled:opacity-50 ${className}`}
    >
      <Text className="font-button text-base text-milk-blue">{title}</Text>
    </Pressable>
  );
}
