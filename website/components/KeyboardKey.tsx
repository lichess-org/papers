import { type PropsWithChildren } from 'react';

export default function KeyboardKey({ children }: PropsWithChildren) {
  return <kbd className="border-rule bg-paper min-w-5 rounded-xs border px-1 py-0.5 text-center">{children}</kbd>;
}
