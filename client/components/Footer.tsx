export function Footer() {
  return (
    <footer className="mt-16 border-t border-gray-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 text-sm text-gray-500 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <p className="text-base font-semibold text-gray-900">RentEase</p>
            <p className="mt-2">Rent furniture & appliances with flexible tenures and zero hassle.</p>
          </div>
          <div>
            <p className="font-semibold text-gray-900">Company</p>
            <ul className="mt-2 space-y-1">
              <li>About</li>
              <li>Careers</li>
              <li>Contact</li>
            </ul>
          </div>
          <div>
            <p className="font-semibold text-gray-900">Support</p>
            <ul className="mt-2 space-y-1">
              <li>FAQs</li>
              <li>Terms</li>
              <li>Privacy</li>
            </ul>
          </div>
        </div>
        <p className="mt-8 text-xs">© {new Date().getFullYear()} RentEase. All rights reserved.</p>
      </div>
    </footer>
  );
}
