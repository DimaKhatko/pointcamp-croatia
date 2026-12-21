import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type ElementType,
  type FocusEvent,
  type InputHTMLAttributes,
} from "react";
import { flushSync } from "react-dom";

/**
 * Lead form fields that do not exist until the visitor touches the form (21.12.2026).
 *
 * The Instagram and Facebook in-app browsers autofill every matching field they find on the
 * page and scroll to it, also right after load: the visitor lands on the form without seeing
 * the page (winter, December 2026: 2 of 4 leads with a behaviour line, price never seen).
 * `readOnly` and neutral attributes do not stop them (checked on Dima's iPhone with the
 * newsletter field), a field that is not in the DOM does.
 *
 * Until the first touch each field is a <button> with the same id, text and look. The first
 * tap on any of them (or on its label), keyboard focus, or a submit mounts all the real
 * fields at once and focuses the tapped one inside the same tap, which iOS needs to open the
 * keyboard. After that it is an ordinary form and autofill works in it. Checkboxes and
 * selects stay real. Never render a text field of a lead form without TapField.
 */
export type TapForm = { open: boolean; openAll: () => void; openAt: (id: string) => void };

export function useTapForm(): TapForm {
  const [open, setOpen] = useState(false);
  const wanted = useRef("");
  // A tap replayed after hydration runs inside an effect, where flushSync cannot render at
  // once: the field appears a moment later and is focused here.
  useEffect(() => {
    if (!open || !wanted.current) return;
    document.getElementById(wanted.current)?.focus();
    wanted.current = "";
  }, [open]);
  function openAll() {
    if (!open) flushSync(() => setOpen(true));
  }
  function openAt(id: string) {
    wanted.current = id;
    openAll();
    document.getElementById(id)?.focus();
  }
  return { open, openAll, openAt };
}

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & {
  tap: TapForm;
  id: string;
  /** What to render once open: "input" (default), or a design-system Input / Textarea. */
  as?: ElementType;
  rows?: number;
  /** Text of a value the field gets by code after it mounts. */
  closedText?: string;
  closedClass?: string;
};

const LOOK =
  "flex w-full cursor-text overflow-hidden rounded-md border border-input bg-transparent px-3 text-left text-base shadow-sm focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none md:text-sm";
const EMPTY = "text-muted-foreground";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const TapField = forwardRef<any, Props>(function TapField(
  { tap, as: Field = "input", closedText, closedClass = "", ...props },
  ref,
) {
  if (tap.open) return <Field ref={ref} {...props} />;

  const value = closedText || String(props.defaultValue ?? "");
  return (
    <button
      type="button"
      id={props.id}
      className={`${props.className ?? ""} ${LOOK} ${value ? "" : EMPTY} ${closedClass}`}
      style={props.style}
      onClick={() => tap.openAt(props.id)}
      onFocus={(event: FocusEvent<HTMLButtonElement>) => {
        // Keyboard users type at once, without pressing Enter first.
        if (event.currentTarget.matches(":focus-visible")) tap.openAt(props.id);
      }}
    >
      {value || props.placeholder}
    </button>
  );
});
