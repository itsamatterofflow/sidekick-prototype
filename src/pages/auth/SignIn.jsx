// Figma: Login page (311:109961). Frames: "sign in" 4226:288203 (default), 4226:288211
// (wrong credentials: values kept, inline error, button "Try again"), 4226:288215 (loading:
// blank page + "Logging you in…"), help overlay 8174:586100 ("For Login Assistance").
// Demo login: admin / sidekick (storage.DEMO_LOGIN). After sign-in it returns to the page
// the guard sent you from, or Home.
import { useEffect, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import Button from '../../components/Button/Button.jsx';
import Dialog from '../../components/Dialog/Dialog.jsx';
import Field from '../../components/Field/Field.jsx';
import Spinner from '../../components/Spinner/Spinner.jsx';
import TextField from '../../components/TextField/TextField.jsx';
import { session } from '../../utils/storage.js';
import logo from '../../assets/sidekick-logo.png';
import './SignIn.css';

export default function SignIn() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [help, setHelp] = useState(false);
  const userRef = useRef(null);
  const passRef = useRef(null);
  const focusAfter = useRef(null);
  const [signedIn] = useState(() => Boolean(session.get()));

  useEffect(() => {
    document.title = 'Login · Sidekick';
  }, []);

  // The form unmounts while loading; focus the right field once it's back.
  useEffect(() => {
    if (loading || !focusAfter.current) return;
    (focusAfter.current === 'username' ? userRef : passRef).current?.focus();
    focusAfter.current = null;
  }, [loading]);

  if (signedIn) return <Navigate to={from} replace />;

  const onSubmit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!username.trim()) next.username = 'Enter your username.';
    if (!password) next.password = 'Enter your password.';
    setErrors(next);
    if (next.username) return userRef.current?.focus();
    if (next.password) return passRef.current?.focus();

    setLoading(true);
    const result = await session.signIn(username, password);
    if (result.ok) {
      navigate(from, { replace: true });
      return;
    }
    setFailed(true);
    setErrors({ password: 'Incorrect username or password, try again.' });
    focusAfter.current = 'password';
    setLoading(false);
  };

  if (loading) {
    return (
      <main className="signin signin--loading">
        <Spinner size={36} label="Logging you in…" />
      </main>
    );
  }

  return (
    <main className="signin">
      <form className="signin__card" onSubmit={onSubmit} noValidate>
        <img className="signin__logo" src={logo} alt="Sidekick" />
        <h1 className="signin__title">Login</h1>

        <div className="signin__group">
          <Field label="Username" error={errors.username}>
            {({ labelId: _labelId, ...props }) => (
              <TextField
                {...props}
                ref={userRef}
                name="username"
                autoComplete="username"
                placeholder="Your GENESYS username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            )}
          </Field>
          <button type="button" className="signin__link" onClick={() => setHelp(true)}>
            Forgot username?
          </button>
        </div>

        <div className="signin__group">
          <Field label="Password" error={errors.password}>
            {({ labelId: _labelId, ...props }) => (
              <TextField
                {...props}
                ref={passRef}
                type="password"
                revealable
                name="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            )}
          </Field>
          <button type="button" className="signin__link" onClick={() => setHelp(true)}>
            Forgot password?
          </button>
        </div>

        <Button type="submit" className="signin__submit">
          {failed ? 'Try again' : 'Login'}
        </Button>
      </form>

      <Dialog
        open={help}
        onClose={() => setHelp(false)}
        title="For Login Assistance"
        actions={<Button onClick={() => setHelp(false)}>OK</Button>}
      >
        <p>Please contact your Vitech Support or GENESYS Administrator.</p>
      </Dialog>
    </main>
  );
}
