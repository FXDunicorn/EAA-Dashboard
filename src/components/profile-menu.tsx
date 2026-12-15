"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Icon } from "./icons";
import { Modal } from "./ui";

export function ProfileMenu({ onNavigate }: { onNavigate?: () => void }) {
  const profile = useRef<HTMLDetailsElement>(null);
  const pathname = usePathname();
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    if (profile.current) profile.current.open = false;
  }, [pathname]);

  useEffect(() => {
    function closeOutside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        profile.current &&
        !profile.current.contains(event.target)
      ) {
        profile.current.open = false;
      }
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);

  return (
    <>
      <details
        className="profile-menu"
        ref={profile}
        onKeyDown={(event) => {
          if (event.key === "Escape" && event.currentTarget.open) {
            event.preventDefault();
            event.stopPropagation();
            event.currentTarget.open = false;
            event.currentTarget.querySelector("summary")?.focus();
          }
        }}
      >
        <summary
          className="profile-trigger"
          aria-label="Profilo utenza DEMO-001"
        >
          <span className="avatar" aria-hidden="true">
            AM
          </span>
          <span className="profile-trigger-label">
            <strong>Anna Martini</strong>
            <span>DEMO-001</span>
          </span>
          <span className="profile-trigger-chevrons" aria-hidden="true">
            <Icon name="chevron" size={12} />
            <Icon name="chevron" size={12} />
          </span>
        </summary>
        <div className="profile-menu-panel">
          <div className="profile-menu-identity">
            <strong>Anna Martini</strong>
            <span>Utenza DEMO-001</span>
          </div>
          <button
            type="button"
            className="profile-menu-action"
            onClick={() => {
              if (profile.current) {
                profile.current.open = false;
                profile.current.querySelector("summary")?.focus();
              }
              setSettingsOpen(true);
            }}
          >
            <Icon name="settings" size={17} /> Impostazioni
          </button>
          <Link
            href="/"
            replace
            className="profile-menu-action"
            onClick={onNavigate}
          >
            <Icon name="external" size={17} /> Logout
          </Link>
        </div>
      </details>
      {settingsOpen && (
        <Modal title="Impostazioni" onClose={() => setSettingsOpen(false)}>
          <div className="modal-body">
            <h3>Profilo</h3>
            <p className="session-hint">Account dimostrativo</p>
            <dl className="profile-settings-list">
              <div>
                <dt>Nome e cognome</dt>
                <dd>Anna Martini</dd>
              </div>
              <div>
                <dt>Numero utenza</dt>
                <dd>DEMO-001</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>anna.martini@example.com</dd>
              </div>
            </dl>
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="button secondary"
              onClick={() => setSettingsOpen(false)}
            >
              Chiudi
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
