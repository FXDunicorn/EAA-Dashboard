"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "./icons";

export function DemoLogin() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);

  function enterDemo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push("/legal-entities");
  }

  return (
    <div className="demo-login">
      <section className="demo-login-access" aria-labelledby="login-title">
        <div className="demo-login-form-wrap">
          <h1 id="login-title" className="demo-login-heading">
            Benvenuto
          </h1>
          <p className="demo-login-welcome">
            Accedi a EAA Evaluation Platform.
          </p>
          <form onSubmit={enterDemo} className="demo-login-form">
            <label htmlFor="demo-email">Email</label>
            <input
              id="demo-email"
              type="email"
              value="anna.martini@example.com"
              readOnly
              autoComplete="off"
            />
            <label htmlFor="demo-password">Password</label>
            <div className="demo-password-field">
              <input
                id="demo-password"
                type={showPassword ? "text" : "password"}
                value="accesso-demo"
                readOnly
                autoComplete="off"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-controls="demo-password"
                aria-pressed={showPassword}
                aria-label={
                  showPassword
                    ? "Nascondi password dimostrativa"
                    : "Mostra password dimostrativa"
                }
              >
                {showPassword ? "Nascondi" : "Mostra"}
              </button>
            </div>
            <button className="button primary demo-login-submit" type="submit">
              Accedi alla demo <Icon name="arrow" size={18} />
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
