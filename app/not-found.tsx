import Link from "next/link";
import PageBackdrop from "@/components/PageBackdrop";
export default function NotFound() {
  return (
    <>
    <PageBackdrop src="/images/photos/undisputed-03-winner.jpg" />
    <section className="section page-top"><div className="wrap">
      <h1 className="display">Not found</h1>
      <p className="lead">This page doesn’t exist or isn’t public yet.</p>
      <Link href="/" className="btn btn-primary">Back to home</Link>
    </div></section>
    </>
  );
}
