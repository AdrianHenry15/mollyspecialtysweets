import { render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Footer } from "@/components/layout/footer";

describe("Storefront footer", () => {
    it("shows the maternity break notice and links the logo home", () => {
        render(<Footer />);

        expect(screen.getByText("Currently taking a maternity break.")).toBeVisible();
        expect(
            screen.getByRole("link", { name: "Molly's Specialty Sweets home" }),
        ).toHaveAttribute("href", "/");
    });

    it("links to the primary storefront pages", () => {
        render(<Footer />);

        const footer = within(screen.getByRole("contentinfo"));
        expect(footer.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
        expect(footer.getByRole("link", { name: "Menu" })).toHaveAttribute("href", "/menu");
        expect(footer.getByRole("link", { name: "About" })).toHaveAttribute("href", "/about");
        expect(footer.getByRole("link", { name: "Contact" })).toHaveAttribute("href", "/contact");
    });

    it("points to the storefront Instagram and website credit", () => {
        render(<Footer />);

        expect(screen.getByRole("link", { name: "Follow us on Instagram" })).toHaveAttribute(
            "href",
            "https://www.instagram.com/mollyspecialtysweets/",
        );
        expect(screen.getByRole("link", { name: "Third Generation Studios" })).toHaveAttribute(
            "href",
            "https://thirdgenerationstudios.com",
        );
    });
});
