import { useEffect, useRef, forwardRef, useImperativeHandle, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";

/**
 * BengaliInput / BengaliTextarea — IME-safe controlled inputs.
 *
 * Problem: React's controlled `value` prop resets the browser's IME composition
 * buffer on every re-render. Bengali (and CJK) input methods rely on
 * composition events, and if React overwrites the DOM value mid-composition,
 * the user's input is destroyed.
 *
 * Solution: Use `defaultValue` (uncontrolled) so React never forcibly sets the
 * DOM value during composition. Sync external value changes via `useEffect`
 * only when composition is NOT active.
 */

type BengaliInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> & {
  value: string;
  onChange: (value: string) => void;
};

export const BengaliInput = forwardRef<HTMLInputElement, BengaliInputProps>(
  ({ value, onChange, ...props }, ref) => {
    const internalRef = useRef<HTMLInputElement>(null);
    const composingRef = useRef(false);

    useImperativeHandle(ref, () => internalRef.current!);

    useEffect(() => {
      const el = internalRef.current;
      if (el && !composingRef.current && el.value !== value) {
        el.value = value;
      }
    }, [value]);

    return (
      <input
        ref={internalRef}
        defaultValue={value}
        onInput={(e) => {
          if (!composingRef.current) {
            onChange(e.currentTarget.value);
          }
        }}
        onCompositionStart={() => {
          composingRef.current = true;
        }}
        onCompositionEnd={(e) => {
          composingRef.current = false;
          onChange(e.currentTarget.value);
        }}
        {...props}
      />
    );
  },
);
BengaliInput.displayName = "BengaliInput";

type BengaliTextareaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "onChange" | "value"> & {
  value: string;
  onChange: (value: string) => void;
};

export const BengaliTextarea = forwardRef<HTMLTextAreaElement, BengaliTextareaProps>(
  ({ value, onChange, ...props }, ref) => {
    const internalRef = useRef<HTMLTextAreaElement>(null);
    const composingRef = useRef(false);

    useImperativeHandle(ref, () => internalRef.current!);

    useEffect(() => {
      const el = internalRef.current;
      if (el && !composingRef.current && el.value !== value) {
        el.value = value;
      }
    }, [value]);

    return (
      <textarea
        ref={internalRef}
        defaultValue={value}
        onInput={(e) => {
          if (!composingRef.current) {
            onChange(e.currentTarget.value);
          }
        }}
        onCompositionStart={() => {
          composingRef.current = true;
        }}
        onCompositionEnd={(e) => {
          composingRef.current = false;
          onChange(e.currentTarget.value);
        }}
        {...props}
      />
    );
  },
);
BengaliTextarea.displayName = "BengaliTextarea";
