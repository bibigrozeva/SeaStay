import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "@/App";

const renderPath = (path: string) => {
  window.history.pushState({}, "", path);
  return render(<App />);
};

describe("app routes", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it("switches language from BG to EN", async () => {
    renderPath("/");

    await userEvent.click(screen.getAllByRole("button", { name: "Български" })[0]);
    expect(await screen.findByRole("link", { name: "Начало" })).toBeInTheDocument();

    await userEvent.click(screen.getAllByRole("button", { name: "English" })[0]);

    expect(await screen.findByRole("link", { name: "Home" })).toBeInTheDocument();
  });

  it("renders apartment detail route", async () => {
    renderPath("/apartments/pomorie-6-3");

    expect(await screen.findByRole("heading", { name: "Pomorie 6.3" })).toBeInTheDocument();
  });

  it("renders styled not-found route", async () => {
    renderPath("/missing-page");

    expect(await screen.findByText("404")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Към началото|Return home/ })).toBeInTheDocument();
  });

  it("renders contact links", async () => {
    renderPath("/contact");

    await waitFor(() => expect(screen.getByRole("link", { name: /Телефон|Phone/ })).toHaveAttribute("href", "tel:+359876110160"));
    expect(screen.getByRole("link", { name: /Имейл|Email/ })).toHaveAttribute("href", "mailto:bibigrozeva@gmail.com");
  });

  it("renders legal terms route", async () => {
    renderPath("/legal");

    expect(await screen.findByRole("heading", { name: /Правила и условия|Rules and Terms/ })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Политика за поверителност|Privacy Policy/ })).toBeInTheDocument();
  });
});
