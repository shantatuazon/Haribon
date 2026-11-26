import { useState } from "react";
import { Link } from "react-router-dom";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import CheckoutForm from "../components/CheckoutForm";
import Icon from "../components/Icon";
import Paragraphs from "../components/cms/Paragraphs";
import { ContentError, ContentLoader } from "../components/cms/ContentStatus";
import { usePage } from "../hooks/usePage";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);
// Donation amounts and the Stripe flow stay in code on purpose:
// CMS editors can change the text on this page, never payment settings.
const amounts = [5, 10, 25, 50];

function Donate() {
  const [amount, setAmount] = useState(10);
  const [clientSecret, setClientSecret] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const content = usePage("donate");
  const intro = content.section("intro");
  const points = content.sectionsStartingWith("point-");
  const formText = content.section("form");

  async function startPayment() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/create-payment-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount }),
      });
      const text = await res.text();
      const data = text ? JSON.parse(text) : null;
      if (!res.ok || !data) {
        throw new Error(
          data?.error ?? "Cannot reach the payment server. Make sure npm run server is running."
        );
      }
      setClientSecret(data.clientSecret);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
    setLoading(false);
  }

  return (
    <section className="donate-page">
      <div className="wrap donate-layout">
        <div className="donate-info">
          <Link to="/" className="back-link">← Back to home</Link>
          {content.loading && <ContentLoader />}
          {content.error && <ContentError message={content.error.message} onRetry={content.reload} />}
          {intro?.eyebrow && <p className="eyebrow">{intro.eyebrow}</p>}
          {intro?.heading && <h1>{intro.heading}</h1>}
          <Paragraphs text={intro?.body} />
          {points.length > 0 && (
            <ul className="donate-points">
              {points.map((point) => (
                <li key={point.id}>
                  {point.icon && <Icon name={point.icon} size={18} badge="white" />} {point.body ?? point.heading}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="donate card">
          {formText?.heading && <h2>{formText.heading}</h2>}
          {formText?.body && <p className="demo-note">{formText.body}</p>}

          {!clientSecret ? (
            <>
              <div className="amounts">
                {amounts.map((a) => (
                  <button
                    key={a}
                    className={`amount ${a === amount ? "selected" : ""}`}
                    onClick={() => setAmount(a)}
                  >
                    ${a}
                  </button>
                ))}
              </div>
              <button className="btn" onClick={startPayment} disabled={loading}>
                {loading ? "Loading..." : "Continue to payment"}
              </button>
              {error && <p className="error">{error}</p>}
            </>
          ) : (
            <Elements stripe={stripePromise} options={{ clientSecret }}>
              <CheckoutForm amount={amount} />
            </Elements>
          )}
        </div>
      </div>
    </section>
  );
}

export default Donate;