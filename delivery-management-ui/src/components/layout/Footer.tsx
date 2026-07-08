export function Footer() {
  return (
    <footer className="absolute bottom-0 w-full h-[37px] bg-black text-gray-400 text-sm flex flex-col sm:flex-row items-center justify-between px-4 gap-1 sm:gap-0">

      {/* Left: Copyright */}
      <span className="text-left sm:text-left text-xs">
        © Genisys Group, 2025. All rights reserved.
      </span>

      {/* Right: Follow + LinkedIn + Policies */}
      <div className="flex items-center gap-2 text-white text-xs flex-wrap justify-center sm:justify-end">
        <span className="font-semibold">Follow</span>

        <a
          href="https://www.linkedin.com/company/genisys-group"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Genisys Group LinkedIn"
          className="hover:opacity-75"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="currentColor"
            viewBox="0 0 24 24"
            className="w-4 h-4 text-white hover:text-gray-300"
          >
            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.025-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.94v5.666h-3.553v-11.45h3.414v1.561h.05c.476-.9 1.637-1.848 3.368-1.848 3.601 0 4.265 2.37 4.265 5.456v6.281zM5.337 7.433c-1.144 0-2.07-.928-2.07-2.07 0-1.142.926-2.07 2.07-2.07 1.142 0 2.07.928 2.07 2.07 0 1.142-.928 2.07-2.07 2.07zm1.777 13.019h-3.554v-11.45h3.554v11.45zM22.225 0h-20.451c-.98 0-1.774.793-1.774 1.774v20.451c0 .98.793 1.774 1.774 1.774h20.451c.98 0 1.775-.793 1.775-1.774v-20.451c0-.981-.794-1.774-1.775-1.774z" />
          </svg>
        </a>

        <span className="text-gray-400 hidden sm:inline">|</span>

        <a
          href="https://genisys-group.com/privacy-policy/"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:underline"
        >
          Privacy
        </a>
        <a
          href="https://genisys-group.com/cookie-policy/"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:underline"
        >
          Cookies
        </a>
        <a
          href="https://genisys-group.com/sitemap/"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:underline"
        >
          Sitemap
        </a>
      </div>
    </footer>
  );
}
