import { useEffect, useState } from 'react';
import { request } from '../utils/api.js';

export default function useDashboard() {
  const [user, setUser] = useState(null);
  const [account, setAccount] = useState(null);
  const [balance, setBalance] = useState(0);
  const [ready, setReady] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [auth, setAuth] = useState({ username: '', email: '', password: '' });
  const [verificationPending, setVerificationPending] = useState(false);
  const [otp, setOtp] = useState('');
  const [transfer, setTransfer] = useState({ to: '', amount: '' });
  const [transactions, setTransactions] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);
  const [transferNotice, setTransferNotice] = useState(null);
  const [showBalance, setShowBalance] = useState(true);
  const [copied, setCopied] = useState(false);

  const loadAccount = async () => {
    const result = await request('/api/account/');
    setAccount(result.account);
    if (result.account.user && typeof result.account.user === 'object') {
      setUser(currentUser => ({ ...currentUser, username: result.account.user.username, email: result.account.user.email }));
    }
    const balanceResult = await request(`/api/account/getbalance/${result.account._id}`);
    setBalance(balanceResult.balance);
  };

  const loadTransactions = async () => {
    setHistoryLoading(true);
    setHistoryError(null);
    try {
      const result = await request('/api/transaction/history');
      setTransactions(result.transactions || []);
    } catch (error) {
      setHistoryError(error.message);
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    request('/api/auth/me').then(data => {
      setUser({ username: data.username, email: data.email, systemUser: data.systemUser });
      return Promise.all([loadAccount().catch(() => {}), loadTransactions()]);
    }).catch(() => {}).finally(() => setReady(true));
  }, []);

  const showMessage = (type, message) => {
    setNotice({ type, message });
    window.setTimeout(() => setNotice(null), 5000);
  };

  const showTransferMessage = (type, message) => {
    setTransferNotice({ type, message });
    window.setTimeout(() => setTransferNotice(null), 5000);
  };

  useEffect(() => {
    if (!user?.email) return;
    const refreshInterval = window.setInterval(async () => {
      try {
        await request('/api/auth/access-token', { method: 'POST' });
      } catch (error) {
        showMessage('error', `Session refresh failed: ${error.message}`);
      }
    }, 15 * 60 * 1000);
    return () => window.clearInterval(refreshInterval);
  }, [user?.email]);

  const handleAuth = async (event) => {
    event.preventDefault(); setBusy(true); setNotice(null);
    try {
      const path = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const data = await request(path, { method: 'POST', body: JSON.stringify(auth) });
      if (authMode === 'register') {
        setVerificationPending(true);
        setOtp('');
        showMessage('success', data.message);
        return;
      }
      const signedInUser = await request('/api/auth/me');
      setUser({ username: signedInUser.username, email: signedInUser.email, systemUser: signedInUser.systemUser });
      try { await Promise.all([loadAccount(), loadTransactions()]); }
      catch { setAccount(null); setBalance(0); }
      showMessage('success', `Welcome${signedInUser.username ? `, ${signedInUser.username}` : ''}. You’re signed in.`);
    } catch (error) {
      if (authMode === 'login' && error.message.toLowerCase().includes('verify your email')) {
        try {
          const result = await request('/api/auth/resend-otp', { method: 'POST', body: JSON.stringify({ email: auth.email }) });
          setVerificationPending(true);
          setOtp('');
          showMessage('success', `${result.message} Enter the code below to verify your email.`);
        } catch (resendError) {
          showMessage('error', resendError.message);
        }
      } else {
        showMessage('error', error.message);
      }
    }
    finally { setBusy(false); }
  };

  const handleVerifyEmail = async (event) => {
    event.preventDefault(); setBusy(true); setNotice(null);
    try {
      const data = await request('/api/auth/verify-email', { method: 'POST', body: JSON.stringify({ email: auth.email, otp }) });
      setVerificationPending(false);
      setAuthMode('login');
      setAuth({ ...auth, password: '' });
      setOtp('');
      showMessage('success', `${data.message} You can now sign in.`);
    } catch (error) { showMessage('error', error.message); }
    finally { setBusy(false); }
  };

  const resendOtp = async () => {
    setBusy(true);
    try {
      const data = await request('/api/auth/resend-otp', { method: 'POST', body: JSON.stringify({ email: auth.email }) });
      showMessage('success', data.message);
    } catch (error) { showMessage('error', error.message); }
    finally { setBusy(false); }
  };

  const createAccount = async () => {
    setBusy(true);
    try {
      const result = await request('/api/account/create', { method: 'POST', body: JSON.stringify({}) });
      setAccount(result.account); setBalance(0);
      showMessage('success', result.message || 'Your account is ready.');
    } catch (error) { showMessage('error', error.message); }
    finally { setBusy(false); }
  };

  const handleTransfer = async (event) => {
    event.preventDefault(); setBusy(true); setTransferNotice(null);
    try {
      const amount = Number(transfer.amount);
      if (!Number.isFinite(amount) || amount <= 0) throw new Error('Enter an amount greater than zero.');
      if (!transfer.to.trim()) throw new Error('Enter the recipient account ID.');
      const idempotencykey = crypto.randomUUID();
      const isSystemUser = user?.systemUser === true;
      const path = isSystemUser ? '/api/transaction/system/initial-funds' : '/api/transaction/';
      const body = isSystemUser
        ? { to: transfer.to.trim(), amount, idempotencykey }
        : { from: account._id, to: transfer.to.trim(), amount, idempotencykey };
      const data = await request(path, { method: 'POST', body: JSON.stringify(body) });
      setTransfer({ to: '', amount: '' }); await Promise.all([loadAccount(), loadTransactions()]);
      showTransferMessage('success', data.message || 'Transfer completed successfully.');
    } catch (error) { showTransferMessage('error', error.message); }
    finally { setBusy(false); }
  };

  const logout = async () => {
    try { await request('/api/auth/logout', { method: 'POST' }); } catch {}
    setUser(null); setAccount(null); setBalance(0); setTransactions([]); setAuth({ username: '', email: '', password: '' });
  };

  const logoutAll = async () => {
    setBusy(true);
    try {
      await request('/api/auth/logout-all', { method: 'POST' });
      setUser(null); setAccount(null); setBalance(0); setTransactions([]); setAuth({ username: '', email: '', password: '' });
      showMessage('success', 'You have been signed out from all devices.');
    } catch (error) {
      showMessage('error', error.message);
    } finally { setBusy(false); }
  };

  const copyAccount = async () => {
    if (!account?._id) return;
    await navigator.clipboard.writeText(account._id);
    setCopied(true); window.setTimeout(() => setCopied(false), 1600);
  };

  return { user, account, balance, ready, authMode, setAuthMode, auth, setAuth, verificationPending, setVerificationPending, otp, setOtp, transfer, setTransfer, transactions, historyLoading, historyError, busy, notice, setNotice, transferNotice, setTransferNotice, showBalance, setShowBalance, copied, loadTransactions, handleAuth, handleVerifyEmail, resendOtp, createAccount, handleTransfer, copyAccount, logout, logoutAll };
}
