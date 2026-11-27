import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, ChartNoAxesCombined, KeyRound, LoaderCircle, LockKeyhole, MailCheck, ShieldCheck, Sparkles } from "lucide-react";
import { beginLogin, requestPasswordResetCode, resendLoginCode, resetPassword, verifyLogin, type AuthUser, type OtpChallenge } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Stage = "credentials" | "login-otp" | "forgot" | "reset";

export function LoginPage({ onAuthenticated }: { onAuthenticated: (user: AuthUser) => void }) {
  const [stage, setStage] = useState<Stage>("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [challenge, setChallenge] = useState<OtpChallenge | null>(null);
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const submitCredentials = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);
    try {
      const next = await beginLogin(email, password);
      setChallenge(next);
      setCode("");
      setStage("login-otp");
      setNotice(`A six-digit verification code was sent to ${next.email}.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sign in failed");
    } finally {
      setBusy(false);
    }
  };

  const submitLoginCode = async (event: FormEvent) => {
    event.preventDefault();
    if (!challenge) return;
    setError("");
    setBusy(true);
    try {
      onAuthenticated(await verifyLogin(email, password, challenge.challengeId, code));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Code verification failed");
    } finally {
      setBusy(false);
    }
  };

  const requestResetCode = async () => {
    setError("");
    setNotice("");
    setBusy(true);
    try {
      const result = await requestPasswordResetCode(email);
      setStage("reset");
      setCode("");
      setNotice(result.message);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not request a reset code");
    } finally {
      setBusy(false);
    }
  };

  const sendResetCode = async (event: FormEvent) => {
    event.preventDefault();
    await requestResetCode();
  };

  const submitPasswordReset = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setNotice("");
    if (newPassword !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      await resetPassword(email, code, newPassword);
      setPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setCode("");
      setStage("credentials");
      setNotice("Password updated. Sign in with your new password.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not reset your password");
    } finally {
      setBusy(false);
    }
  };

  const resendCode = async () => {
    if (!challenge) return;
    setError("");
    setBusy(true);
    try {
      const next = await resendLoginCode(challenge.challengeId);
      setChallenge(next);
      setCode("");
      setNotice(`A new verification code was sent to ${next.email}.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not resend the code");
    } finally {
      setBusy(false);
    }
  };

  const backToSignIn = () => {
    setError("");
    setNotice("");
    setCode("");
    setStage("credentials");
  };

  const title = stage === "credentials" ? "Welcome back" : stage === "login-otp" ? "Verify your email" : stage === "forgot" ? "Forgot password?" : "Choose a new password";
  const description = stage === "credentials" ? "Sign in to pick up where your team left off." : stage === "login-otp" ? "Enter the six-digit code we emailed you to finish signing in." : stage === "forgot" ? "We’ll send a verification code to your work email." : "Verify your code, then choose a new password.";
  const Icon = stage === "login-otp" ? MailCheck : stage === "reset" ? KeyRound : LockKeyhole;

  return (
    <main className="login-shell">
      <div className="login-ambient" aria-hidden="true">
        <div className="login-grid" />
        <div className="login-glow login-glow-one" />
        <div className="login-glow login-glow-two" />
      </div>

      <section className="login-brand" aria-label="CA-VERSE">
        <div className="login-wordmark">
          <div className="login-logo"><span>CA</span><i /></div>
          <span>CA-VERSE</span>
        </div>
        <div className="login-brand-copy">
          <div className="login-eyebrow"><Sparkles size={14} /> THE PRACTICE, IN SYNC</div>
          <h1>More clarity.<br /><span>Less closing time.</span></h1>
          <p>Keep client work, compliance, and cash flow moving together from one calm workspace.</p>
        </div>
        <div className="login-proof">
          <div className="login-proof-icon"><ChartNoAxesCombined size={18} /></div>
          <div><strong>Your firm, at a glance</strong><span>Clients, filings, and receivables in one place.</span></div>
          <ArrowRight className="login-proof-arrow" size={17} />
        </div>
        <div className="login-brand-foot"><span>SHARMA & ASSOCIATES</span><span>CHARTERED ACCOUNTANTS</span></div>
      </section>

      <section className="login-panel" aria-label="Sign in">
        <div className="login-scene" aria-hidden="true">
          <div className="login-orbit login-orbit-a" />
          <div className="login-orbit login-orbit-b" />
          <div className="login-float-card login-float-card-a"><span className="login-float-dot" /><span>GST filing</span><b>On track</b></div>
          <div className="login-float-card login-float-card-b"><span className="login-bars"><i /><i /><i /><i /></span><span>Collections</span><b>↑ 12.8%</b></div>
          <div className="login-cube"><i /><i /><i /><i /><i /><i /></div>
          <div className="login-scene-shadow" />
        </div>

        <Card className="login-card">
          <CardHeader className="login-card-header">
            <div className="login-card-mark"><Icon size={18} /></div>
            <div className="login-card-kicker"><span /> FIRM WORKSPACE</div>
            <CardTitle>{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </CardHeader>
          <CardContent className="login-card-content">
            {stage === "credentials" && <form onSubmit={submitCredentials} className="login-form">
              <div className="login-field">
                <Label htmlFor="login-email">Work email</Label>
                <Input id="login-email" type="email" autoComplete="username" placeholder="you@yourfirm.com" required value={email} onChange={e => setEmail(e.target.value)} />
              </div>
              <div className="login-field">
                <div className="login-password-label"><Label htmlFor="login-password">Password</Label><span>Secure sign in</span></div>
                <Input id="login-password" type="password" autoComplete="current-password" placeholder="Enter your password" required value={password} onChange={e => setPassword(e.target.value)} />
              </div>
              {error && <p role="alert" className="login-error">{error}</p>}
              {notice && <p role="status" className="login-notice">{notice}</p>}
              <Button type="submit" className="login-submit" disabled={busy}>
                {busy ? <><LoaderCircle className="h-4 w-4 animate-spin" /> Signing you in…</> : <>Continue securely <ArrowRight size={17} /></>}
              </Button>
              <button type="button" className="login-text-button login-forgot" onClick={() => { setError(""); setNotice(""); setStage("forgot"); }}>Forgot password?</button>
            </form>}

            {stage === "login-otp" && <form onSubmit={submitLoginCode} className="login-form">
              <div className="login-code-destination"><MailCheck size={16} /><span>{challenge?.email}</span></div>
              <div className="login-field">
                <Label htmlFor="login-code">Six-digit email code</Label>
                <Input id="login-code" name="code" type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="[0-9]{6}" placeholder="000000" required value={code} onChange={e => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} className="login-code-input" />
              </div>
              {error && <p role="alert" className="login-error">{error}</p>}
              {notice && <p role="status" className="login-notice">{notice}</p>}
              <Button type="submit" className="login-submit" disabled={busy || code.length !== 6}>
                {busy ? <><LoaderCircle className="h-4 w-4 animate-spin" /> Verifying…</> : <>Verify and sign in <ArrowRight size={17} /></>}
              </Button>
              <div className="login-inline-actions"><span>Didn’t get a code?</span><button type="button" className="login-text-button" disabled={busy} onClick={() => void resendCode()}>Resend code</button></div>
              <button type="button" className="login-back-button" onClick={backToSignIn}><ArrowLeft size={14} /> Back to sign in</button>
            </form>}

            {stage === "forgot" && <form onSubmit={sendResetCode} className="login-form">
              <div className="login-field">
                <Label htmlFor="login-email">Work email</Label>
                <Input id="login-email" type="email" autoComplete="username" placeholder="you@yourfirm.com" required value={email} onChange={e => setEmail(e.target.value)} />
              </div>
              {error && <p role="alert" className="login-error">{error}</p>}
              <Button type="submit" className="login-submit" disabled={busy}>
                {busy ? <><LoaderCircle className="h-4 w-4 animate-spin" /> Sending code…</> : <>Email me a reset code <ArrowRight size={17} /></>}
              </Button>
              <button type="button" className="login-back-button" onClick={backToSignIn}><ArrowLeft size={14} /> Back to sign in</button>
            </form>}

            {stage === "reset" && <form onSubmit={submitPasswordReset} className="login-form">
              <p role="status" className="login-notice">{notice || `Enter the code sent to ${email}.`}</p>
              <div className="login-field">
                <Label htmlFor="reset-code">Six-digit email code</Label>
                <Input id="reset-code" type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="[0-9]{6}" placeholder="000000" required value={code} onChange={e => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} className="login-code-input" />
              </div>
              <div className="login-field">
                <Label htmlFor="new-password">New password</Label>
                <Input id="new-password" type="password" autoComplete="new-password" minLength={8} required value={newPassword} onChange={e => setNewPassword(e.target.value)} />
              </div>
              <div className="login-field">
                <Label htmlFor="confirm-password">Confirm new password</Label>
                <Input id="confirm-password" type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
              </div>
              {error && <p role="alert" className="login-error">{error}</p>}
              <Button type="submit" className="login-submit" disabled={busy || code.length !== 6}>
                {busy ? <><LoaderCircle className="h-4 w-4 animate-spin" /> Updating password…</> : <>Reset password <ArrowRight size={17} /></>}
              </Button>
              <div className="login-inline-actions"><span>Need another code?</span><button type="button" className="login-text-button" disabled={busy} onClick={() => void requestResetCode()}>Resend code</button></div>
              <button type="button" className="login-back-button" onClick={backToSignIn}><ArrowLeft size={14} /> Back to sign in</button>
            </form>}

            <div className="login-secure-note"><ShieldCheck size={15} /><span>Your workspace is protected with role-based access.</span></div>
          </CardContent>
        </Card>
        <div className="login-panel-foot"><span>© 2026 CA-VERSE</span><span>MADE FOR THE WAY YOUR FIRM WORKS</span></div>
      </section>
    </main>
  );
}
