"use client";

import { useEffect, useId, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { INFORMATION_NAV } from "@/lib/config/navigation";
import { EXPLORE_LINKS } from "@/lib/config/site";
import { ThemeToggle } from "./theme-toggle";
import styles from "./site-menu.module.css";

const sections = [
  { title: "Explore", items: EXPLORE_LINKS },
  INFORMATION_NAV,
];

function closeMenu(menu: HTMLDialogElement | null) {
  if (!menu?.open || menu.hasAttribute("data-closing")) return;
  menu.setAttribute("data-closing", "");
  const finish = () => {
    menu.close();
    menu.removeAttribute("data-closing");
  };
  // Keep focus and scroll inside the native modal until the panel has faded out.
  const transitions = menu.getAnimations();
  if (transitions.length) {
    void Promise.allSettled(transitions.map(animation => animation.finished)).then(finish);
  } else {
    finish();
  }
}

export function SiteMenu({ isAuthed, homePath }: { isAuthed: boolean; homePath: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const pathname = usePathname();
  const close = () => closeMenu(dialog.current);
  const iconButton = "grid size-9 place-items-center rounded-md hover:bg-muted";

  useEffect(() => {
    closeMenu(dialog.current);
  }, [pathname]);

  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center gap-1 lg:hidden">
        <ThemeToggle />
      </div>
      <button type="button" aria-label="Open menu" aria-haspopup="dialog" aria-controls={id}
        className={iconButton} onClick={() => dialog.current?.showModal()}>
        <Menu size={20} />
      </button>
      <dialog ref={dialog} id={id} aria-label="Site menu"
        className={`${styles.drawer} site-menu fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-80 max-w-[90vw] border-l bg-background p-0 text-foreground shadow-xl backdrop:bg-black/45`}
        onCancel={event => { event.preventDefault(); close(); }}
        onClick={event => { if (event.target === event.currentTarget) close(); }}>
        <div className="flex h-full flex-col">
          <header className="flex items-center justify-between border-b px-5 py-3">
            <h2 className="font-display text-2xl">Menu</h2>
            <button type="button" aria-label="Close menu" className={iconButton} onClick={close}>
              <X size={18} />
            </button>
          </header>
          <nav aria-label="Site navigation" className="flex-1 space-y-6 overflow-y-auto overscroll-contain p-5">
            {sections.map(section => (
              <div key={section.title}>
                <h3 className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">{section.title}</h3>
                <ul>
                  {section.items.map(link => (
                    <li key={link.href}>
                      <Link href={link.href} onClick={close}
                        aria-current={pathname === link.href ? "page" : undefined}
                        className="block rounded-md px-3 py-2 text-sm font-medium hover:bg-muted aria-[current=page]:bg-muted">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="flex flex-wrap gap-4 border-t pt-4 text-sm font-medium">
              {isAuthed ? (
                <Link href={homePath} onClick={close}>My dashboard</Link>
              ) : (
                <>
                  <Link href="/login" onClick={close}>Sign in</Link>
                  <Link href="/register" onClick={close}>Create account</Link>
                </>
              )}
            </div>
          </nav>
        </div>
      </dialog>
    </div>
  );
}
