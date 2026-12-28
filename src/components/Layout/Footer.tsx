import { Suspense } from "react";
import { connection } from "next/server";

async function CopyrightYear() {
  await connection();
  return <>&copy; {new Date().getFullYear()}</>;
}

export default function Footer() {
  return (
    <footer className="bg-slate-950/75 text-slate-400 py-6 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <p className="text-sm">
          <Suspense fallback={null}>
            <CopyrightYear />
          </Suspense>{" "}
          Niyas M N. All rights reserved.
        </p>
      </div>
    </footer>
  );
}