export type WrappedScene = { kind: string; company: string | null; index: number | null };

export function mount(
  host: HTMLElement,
  opts: {
    data: unknown;
    onExit?: () => void;
    onScene?: (info: WrappedScene) => void;
    onComplete?: () => void;
    onApplause?: (info: { company: string; count: number }) => void;
  },
): { el: HTMLElement; scrollToTop: () => void; destroy: () => void };
