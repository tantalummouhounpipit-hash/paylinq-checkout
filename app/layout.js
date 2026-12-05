export const metadata = {
  title: "PayLinq Checkout",
  description: "Pay a PayLinq payment link",
};

const bodyStyle = {
  margin: 0,
  fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
  background: "#f4f6fb",
  color: "#14213d",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={bodyStyle}>
        <main style={{ maxWidth: 440, margin: "48px auto", padding: "0 16px" }}>{children}</main>
      </body>
    </html>
  );
}
