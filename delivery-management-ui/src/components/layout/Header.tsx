import { useTheme } from '../theme/theme-provider';
import { ThemeToggle } from './ThemeToggle';
import { UserMenu } from './UserMenu';

export function Header() {
  const { theme } = useTheme();

  const logoSrc = 'assets/genisys_logo-removebg-preview.png';

  return (
    <header className="w-full flex-none shadow-md z-50 h-[40px] sticky top-0 left-0 right-0">
      <nav className="flex justify-between items-center h-full px-4 bg-background text-foreground transition-colors">
        {/* Left: Logo */}
        <div
          className={`flex-shrink-0 rounded ${
            theme === 'dark' ? 'bg-white p-1' : ''
          }`}
        >
          <img
            src={logoSrc}
            alt="Genisys Group Logo"
            className="h-[24px] w-[120px] object-contain transition-all duration-300 ease-in-out"
          />
        </div>

        {/* Center: Title */}
        <h1 className="text-base font-medium text-center flex-1 hidden sm:block">
          Delivery Management Hub
        </h1>

        {/* Right: Toggle & User */}
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <UserMenu />
        </div>
      </nav>
    </header>
  );
}
