import Link from "next/link";

const links = [
  { href: "/", label: "Advisor" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/compare", label: "Compare" },
];

export function Navbar() {
  return (
    <header className="border-b border-[#2a3a52] bg-[#121a2b]">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <Link href="/" className="text-xl font-semibold tracking-tight text-[#e8eef7]">
          CloudWise
        </Link>
        <nav className="flex flex-wrap gap-4 text-sm font-medium">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-[#7eb0ea] hover:underline"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
