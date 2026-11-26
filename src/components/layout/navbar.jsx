"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X, ChevronDown } from "lucide-react";
import { usePathname } from "next/navigation";
import { buildProductDropdownFromContent } from "@/lib/productNav";
import { DEFAULT_BRAND } from "@/lib/brandAssets";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Product" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
  { label: "Career", href: "/career" },
  { label: "Courses", href: "/courses" },
];

const DEFAULT_PRODUCT_DROPDOWN = {
  column1: {
    heading: "Platforms",
    items: [
      {
        label: "PRESTIGE RIDESHARE CLUB",
        href: "https://prestigerideshareclub.com.au/",
        logo: "/images/partnerships/partner-1.png",
      },
      {
        label: "PTRS CLUB",
        href: "https://www.ptrsclub.com.au/",
        logo: "/images/partnerships/partner-2.png",
      },
      {
        label: "Brisbane Rideshare Club",
        href: "https://thebrc.com.au/",
        logo: "/images/partnerships/partner-3.png",
      },
    ],
  },

  column2: {
    heading: "Solutions",
    items: [
      {
        label: "CHOICE RIDESHARE CLUB",
        href: "https://fcrc.au/",
        logo: "/images/partnerships/partner-4.png",
      },
      {
        label: "PRESTIGE RIDESHARE CLUB",
        href: "https://prestigerideshareclub.com.au/",
        logo: "/images/partnerships/partner-1.png",
      },
      {
        label: "PTRS CLUB",
        href: "https://www.ptrsclub.com.au/",
        logo: "/images/partnerships/partner-2.png",
      },
    ],
  },
};

function isExternalProductLink(item) {
  return (
    item?.external === true ||
    (typeof item?.href === "string" && /^https?:\/\//i.test(item.href))
  );
}

function ProductDropdownLink({ item, className, children, onNavigate }) {
  if (isExternalProductLink(item)) {
    return (
      <a
        href={item.href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onNavigate}
        className={className}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={item.href} onClick={onNavigate} className={className}>
      {children}
    </Link>
  );
}

export default function Navbar({ content, productsContent, brand }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isProductOpen, setIsProductOpen] = useState(false);

  const pathname = usePathname();

  // Hide navbar on login and dashboard pages
  if (pathname === "/login" || pathname.startsWith("/dashboard")) {
    return null;
  }

  const fromProducts = buildProductDropdownFromContent(productsContent);
  const legacyDropdown =
    content?.productDropdown &&
    content.productDropdown.column1?.items?.length > 0
      ? content.productDropdown
      : DEFAULT_PRODUCT_DROPDOWN;

  const PRODUCT_DROPDOWN = fromProducts || legacyDropdown;
  const productViewAllHref = fromProducts?.viewAllHref || "/products";
  const siteLogoUrl = brand?.siteLogoUrl || DEFAULT_BRAND.siteLogoUrl;

  return (
    <header className="relative w-full border-b border-gray-100 bg-white">
      <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-10">
        {/* Logo */}
        <Link href="/" className="flex shrink-0 items-center">
          <Image
            src={siteLogoUrl}
            alt="Technaz"
            width={200}
            height={40}
            priority
            className="h-4 w-auto md:h-5"
          />
        </Link>

        {/* Desktop Navigation */}
        <ul className="hidden items-center gap-8 text-sm font-medium text-brand-dark md:flex">
          {NAV_LINKS.map((link) => {
            const isProduct = link.label === "Product";

            const isActive = isProduct
              ? pathname.startsWith("/products")
              : link.href === "/"
                ? pathname === "/"
                : pathname === link.href ||
                  pathname.startsWith(`${link.href}/`);

            // Product dropdown
            if (isProduct) {
              return (
                <li
                  key={link.label}
                  className="relative"
                  onMouseEnter={() => setIsProductOpen(true)}
                  onMouseLeave={() => setIsProductOpen(false)}
                >
                  <button
                    type="button"
                    className="relative flex items-center gap-1 py-1"
                    onClick={() =>
                      setIsProductOpen((prev) => !prev)
                    }
                  >
                    <span
                      className={
                        isActive
                          ? "text-brand-green"
                          : "text-brand-dark transition-colors hover:text-brand-green"
                      }
                    >
                      {link.label}
                    </span>

                    <ChevronDown
                      size={14}
                      className={`transition-transform ${
                        isProductOpen ? "rotate-180" : ""
                      } ${
                        isActive
                          ? "text-brand-green"
                          : "text-brand-dark"
                      }`}
                    />

                    {isActive && (
                      <span className="absolute -bottom-1 left-0 h-[2px] w-full rounded-full bg-brand-green" />
                    )}
                  </button>

                  {/* Product Dropdown */}
                  {isProductOpen && (
                    <div className="absolute left-1/2 top-full z-50 -translate-x-1/2 pt-4">
                      <div className="w-[650px] rounded-2xl border border-gray-100 bg-white p-7 shadow-2xl">
                        <div className="grid grid-cols-2 gap-10">
                          {/* Platforms */}
                          <div>
                            <h4 className="text-xs font-bold uppercase tracking-wider text-brand-gray">
                              {PRODUCT_DROPDOWN.column1.heading}
                            </h4>

                            <div className="mt-4 flex flex-col gap-2">
                              {PRODUCT_DROPDOWN.column1.items.map(
                                (item, index) => (
                                  <ProductDropdownLink
                                    key={`${item.label}-${index}`}
                                    item={item}
                                    onNavigate={() => setIsProductOpen(false)}
                                    className="group flex items-center gap-4 rounded-xl p-3 transition-colors hover:bg-gray-50"
                                  >
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center">
                                      <Image
                                        src={item.logo}
                                        alt={item.label}
                                        width={40}
                                        height={40}
                                        className="h-full w-full object-contain"
                                      />
                                    </div>

                                    <div className="min-w-0">
                                      <p className="text-xs font-semibold text-brand-dark transition-colors group-hover:text-brand-green">
                                        {item.label}
                                      </p>
                                    </div>
                                  </ProductDropdownLink>
                                )
                              )}
                            </div>
                          </div>

                          {/* Solutions */}
                          <div>
                            <h4 className="text-xs font-bold uppercase tracking-wider text-brand-gray">
                              {PRODUCT_DROPDOWN.column2.heading}
                            </h4>

                            <div className="mt-4 flex flex-col gap-2">
                              {PRODUCT_DROPDOWN.column2.items.map(
                                (item, index) => (
                                  <ProductDropdownLink
                                    key={`${item.label}-${index}`}
                                    item={item}
                                    onNavigate={() => setIsProductOpen(false)}
                                    className="group flex items-center gap-4 rounded-xl p-3 transition-colors hover:bg-gray-50"
                                  >
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center">
                                      <Image
                                        src={item.logo}
                                        alt={item.label}
                                        width={40}
                                        height={40}
                                        className="h-full w-full object-contain"
                                      />
                                    </div>

                                    <div className="min-w-0">
                                      <p className="text-xs font-semibold text-brand-dark transition-colors group-hover:text-brand-green">
                                        {item.label}
                                      </p>
                                    </div>
                                  </ProductDropdownLink>
                                )
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="mt-6 border-t border-gray-100 pt-4 text-center">
                          <Link
                            href={productViewAllHref}
                            onClick={() => setIsProductOpen(false)}
                            className="text-xs font-semibold text-brand-green transition-colors hover:text-brand-green-dark"
                          >
                            View all products
                          </Link>
                        </div>
                      </div>
                    </div>
                  )}
                </li>
              );
            }

            // Normal navigation links
            return (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="relative py-1"
                >
                  <span
                    className={
                      isActive
                        ? "text-brand-green"
                        : "text-brand-dark transition-colors hover:text-brand-green"
                    }
                  >
                    {link.label}
                  </span>

                  {isActive && (
                    <span className="absolute -bottom-1 left-0 h-[2px] w-full rounded-full bg-brand-green" />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Desktop Get a Quote */}
        <Link
          href="/contact"
          className="hidden items-center justify-center rounded-full bg-brand-green px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-green-dark md:inline-flex"
        >
          Get a Quote
        </Link>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-md p-2 text-brand-dark md:hidden"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="border-t border-gray-100 bg-white px-6 py-4 md:hidden">
          <ul className="flex flex-col gap-4 text-sm font-medium">
            {NAV_LINKS.map((link) => {
              const isProduct = link.label === "Product";

              const isActive = isProduct
                ? pathname.startsWith("/products")
                : link.href === "/"
                  ? pathname === "/"
                  : pathname === link.href ||
                    pathname.startsWith(`${link.href}/`);

              // Mobile Product Dropdown
              if (isProduct) {
                return (
                  <li key={link.label}>
                    <button
                      type="button"
                      onClick={() =>
                        setIsProductOpen((prev) => !prev)
                      }
                      className={
                        isActive
                          ? "flex w-full items-center justify-between font-semibold text-brand-green"
                          : "flex w-full items-center justify-between text-brand-dark transition-colors hover:text-brand-green"
                      }
                    >
                      <span>{link.label}</span>

                      <ChevronDown
                        size={16}
                        className={`transition-transform ${
                          isProductOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {isProductOpen && (
                      <div className="mt-3 flex flex-col gap-2 pl-3">
                        {[
                          ...PRODUCT_DROPDOWN.column1.items,
                          ...PRODUCT_DROPDOWN.column2.items,
                        ].map((item, index) => (
                          <ProductDropdownLink
                            key={`${item.label}-${index}`}
                            item={item}
                            onNavigate={() => {
                              setIsOpen(false);
                              setIsProductOpen(false);
                            }}
                            className="group flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-gray-50"
                          >
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center">
                              <Image
                                src={item.logo}
                                alt={item.label}
                                width={32}
                                height={32}
                                className="h-full w-full object-contain"
                              />
                            </div>

                            <p className="text-xs font-semibold text-brand-dark transition-colors group-hover:text-brand-green">
                              {item.label}
                            </p>
                          </ProductDropdownLink>
                        ))}

                        <Link
                          href={productViewAllHref}
                          onClick={() => {
                            setIsOpen(false);
                            setIsProductOpen(false);
                          }}
                          className="mt-2 pl-3 text-xs font-semibold text-brand-green"
                        >
                          View all products
                        </Link>
                      </div>
                    )}
                  </li>
                );
              }

              // Mobile Normal Links
              return (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    onClick={() => setIsOpen(false)}
                    className={
                      isActive
                        ? "block font-semibold text-brand-green"
                        : "block text-brand-dark transition-colors hover:text-brand-green"
                    }
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Mobile Get a Quote */}
          <Link
            href="/contact"
            onClick={() => setIsOpen(false)}
            className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-brand-green px-5 py-2.5 text-sm font-semibold text-white"
          >
            Get a Quote
          </Link>
        </div>
      )}
    </header>
  );
}