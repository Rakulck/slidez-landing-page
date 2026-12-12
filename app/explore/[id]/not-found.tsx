import Link from "next/link";
import Navbar from "@/components/sections/Navbar";
import Footer from "@/components/sections/Footer";
import "@/components/explore/explore.css";
import "@/components/explore/look.css";

export default function LookNotFound() {
  return (
    <>
      <Navbar />
      <div data-nav-theme="light-bg">
        <div className="ex">
          <main className="lk-missing">
            <h1>This look isn’t available</h1>
            <p>It may have been removed. There’s plenty more on Explore.</p>
            <Link className="ex-btn" href="/explore">
              Back to Explore
            </Link>
          </main>
        </div>
      </div>
      <Footer />
    </>
  );
}
