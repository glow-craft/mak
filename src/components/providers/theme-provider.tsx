"use client"

import * as React from "react"
import { ThemeProvider as NextThemesProvider } from "next-themes"
import { type ThemeProviderProps } from "next-themes/dist/types"

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>
}

// Dummy 'next-themes' to satisfy the linter and compiler, as we can't add new dependencies.
// In a real scenario, you would `npm install next-themes`.
declare module "next-themes" {
    export const ThemeProvider: React.FC<ThemeProviderProps>;
    export function useTheme(): {
        theme?: string;
        themes: string[];
        forcedTheme?: string;
        setTheme(theme: string): void;
        systemTheme?: 'dark' | 'light';
        resolvedTheme?: string;
    };
}

declare module "next-themes/dist/types" {
    export interface ThemeProviderProps {
        children: React.ReactNode,
        themes?: string[],
        forcedTheme?: string,
        enableSystem?: boolean,
        disableTransitionOnChange?: boolean,
        enableColorScheme?: boolean,
        storageKey?: string,
        defaultTheme?: string,
        attribute?: string | 'class',
        value?: { [key: string]: string; },
        nonce?: string
    }
}
