import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "../firebase";
export default function Login({ error, setError }) {
  const login = async () => {
    setError("");
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (e) {
      if (e.code === "auth/popup-closed-by-user")
        setError("The sign-in window was closed. Try again.");
      else if (e.code === "auth/popup-blocked")
        setError(
          "Your browser blocked the sign-in popup. Allow popups and try again.",
        );
      else setError(e.message || "Could not sign in. Please try again.");
    }
  };
  return (
    <main className="login-shell">
      <section className="login-card">
        <div className="brand-mark">N</div>
        <p className="eyebrow">NOTIFYHUB</p>
        <h1>Sign in to your account</h1>
        <p className="muted">
          A simple demo of Google authentication and web push notifications.
        </p>
        {error && <div className="alert error">{error}</div>}
        <button className="google-btn" onClick={login}>
          <span className="google-icon">G</span> Sign in with Google
        </button>
        <p className="fineprint">
          Your Google account is used only for authentication.
        </p>
      </section>
    </main>
  );
}
