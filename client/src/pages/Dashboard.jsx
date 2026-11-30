import { useEffect, useState } from "react";
import { signOut } from "firebase/auth";
import { auth, firebaseApp, messagingIfSupported } from "../firebase";
import { getToken, onMessage } from "firebase/messaging";
import { apiRequest } from "../services/api";
export default function Dashboard({ user }) {
  const [token, setToken] = useState("");
  const [status, setStatus] = useState(Notification.permission);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");
  const [title, setTitle] = useState("Hello from NotifyHub");
  const [body, setBody] = useState("This is a test push notification.");
  const [history, setHistory] = useState([]);
  useEffect(() => {
    if (!user) return;
    let unsubscribe;
    (async () => {
      try {
        const m = await messagingIfSupported();
        if (m)
          unsubscribe = onMessage(m, (payload) => {
            const text =
              payload.notification?.body ||
              payload.data?.body ||
              "New message received";
            setToast(
              payload.notification?.title
                ? `${payload.notification.title}: ${text}`
                : text,
            );
            setTimeout(() => setToast(""), 1000);
          });
      } catch (e) {
        console.warn("Foreground listener unavailable", e);
      }
    })();
    return () => unsubscribe?.();
  }, [user]);
  const enable = async () => {
    setMessage("");
    setBusy(true);
    try {
      if (!("Notification" in window)) {
        throw new Error("Notifications are not supported by this browser.");
      }
      const permission = await Notification.requestPermission();
      setStatus(permission);
      if (permission !== "granted") {
        setMessage(
          permission === "denied"
            ? "Notifications are blocked in browser settings."
            : "Permission was not granted.",
        );
        return;
      }
      const registration = await navigator.serviceWorker.register(
        "/firebase-messaging-sw.js",
      );
      const m = await messagingIfSupported();
      if (!m) throw new Error("Messaging is not supported in this browser.");
      const vapid = import.meta.env.VITE_FIREBASE_VAPID_KEY;
      if (!vapid)
        throw new Error(
          "Missing VAPID key. Add VITE_FIREBASE_VAPID_KEY to client/.env.",
        );
      const fcmToken = await getToken(m, {
        vapidKey: vapid,
        serviceWorkerRegistration: registration,
      });
      if (!fcmToken) throw new Error("Could not generate an FCM token.");
      setToken(fcmToken);
      await apiRequest("/api/save-token", user, { token: fcmToken });
      setMessage("Notifications enabled and token saved to the backend.");
    } catch (e) {
      setMessage(e.message || "Unable to enable notifications.");
    } finally {
      setBusy(false);
    }
  };
  const send = async () => {
    setMessage("");
    try {
      const result = await apiRequest("/api/send-notification", user, {
        title,
        body,
        target: "all",
      });
      setMessage(`Notification sent to ${result.successCount ?? 0} device(s).`);
      setHistory((h) => [
        {
          title,
          body,
          date: new Date().toLocaleString(),
          result: result.successCount ?? 0,
        },
        ...h,
      ]);
    } catch (e) {
      setMessage(e.message);
    }
  };
  return (
    <main className="dash">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark small">N</div>
          <span>NotifyHub</span>
        </div>
        <button className="ghost" onClick={() => signOut(auth)}>
          Log out
        </button>
      </header>
      <section className="welcome">
        <div>
          <p className="eyebrow">YOUR DASHBOARD</p>
          <h1>Welcome, {user.displayName?.split(" ")[0] || "there"} 👋</h1>
          <p className="muted">
            Manage your account and web notification preferences.
          </p>
        </div>
      </section>
      <section className="profile panel">
        <img
          className="avatar"
          src={user.photoURL || "https://placehold.co/96"}
          alt="Profile"
        />
        <div>
          <h2>{user.displayName || "Google User"}</h2>
          <p className="muted">{user.email}</p>
          <span className="pill">Signed in with Google</span>
        </div>
      </section>
      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">WEB PUSH</p>
            <h2>Notifications</h2>
          </div>
          <span className={`pill ${status === "granted" ? "success" : ""}`}>
            {status}
          </span>
        </div>
        <p className="muted">
          Enable browser notifications to receive updates even when this tab is
          not active.
        </p>
        <button
          className="primary"
          disabled={busy || status === "denied"}
          onClick={enable}
        >
          {busy
            ? "Enabling…"
            : status === "granted"
              ? "Refresh / save token"
              : "Enable Notifications"}
        </button>
        {status === "denied" && (
          <p className="alert warning">
            Permission is blocked. Change notification permissions in your
            browser's site settings.
          </p>
        )}
        {message && <p className="alert">{message}</p>}
        {token && (
          <div className="token">
            <label>FCM token</label>
            <code>{token}</code>
            <button
              className="ghost"
              onClick={() => navigator.clipboard.writeText(token)}
            >
              Copy token
            </button>
          </div>
        )}
      </section>
      <section className="panel">
        <p className="eyebrow">BONUS DEMO</p>
        <h2>Send a test notification</h2>
        <p className="muted">
          This demo form sends to saved tokens. In a real application, restrict
          this endpoint to authorized administrators.
        </p>
        <label>Title</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Notification title"
        />
        <label>Message</label>
        <textarea
          rows="3"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Notification body"
        />
        <button
          className="primary"
          onClick={send}
          disabled={!title.trim() || !body.trim()}
        >
          Send to all saved devices
        </button>
      </section>
      {history.length > 0 && (
        <section className="panel">
          <h2>Local send history</h2>
          {history.map((h, i) => (
            <div className="history" key={i}>
              <strong>{h.title}</strong>
              <p>{h.body}</p>
              <small>
                {h.date} · sent to {h.result}
              </small>
            </div>
          ))}
        </section>
      )}
      {toast && <div className="toast">{toast}</div>}
    </main>
  );
}
