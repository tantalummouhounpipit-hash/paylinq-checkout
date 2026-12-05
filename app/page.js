import Link from "next/link";
import { LINKS } from "../lib/paylinqApi";

export default function Home() {
  return (
    <div>
      <h1 style={{ fontSize: 24 }}>PayLinq Checkout</h1>
      <p>Demo payment links:</p>
      <ul>
        {Object.entries(LINKS).map(([id, link]) => (
          <li key={id}>
            <Link href={`/pay/${id}`}>
              {id}: {link.description}
            </Link>{" "}
            · <Link href={`/pay/${id}?debug=1`}>diagnostics</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
