import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";

export function Navbar() {
  const [location] = useLocation();

  const links = [
    { href: "/", label: "Yearn" },
    { href: "/about", label: "About" },
    { href: "/confess", label: "Confess" },
    { href: "/admin", label: "Control" },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-white/5">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link href="/" className="text-2xl font-display font-bold tracking-widest text-primary hover:text-red-500 transition-colors duration-300">
          HEARTBROKEN
        </Link>
        
        <div className="flex items-center space-x-8">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="relative group py-2">
              <span className={`text-sm tracking-widest uppercase transition-colors duration-300 ${location === link.href ? 'text-foreground' : 'text-muted-foreground group-hover:text-foreground'}`}>
                {link.label}
              </span>
              {location === link.href && (
                <motion.div 
                  layoutId="underline"
                  className="absolute bottom-0 left-0 w-full h-px bg-primary shadow-[0_0_10px_rgba(255,0,0,0.5)]"
                />
              )}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
