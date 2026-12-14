import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

function Home() {
  const [apiStatus, setApiStatus] = useState({ state: 'checking', message: 'Checking backend...' });

  useEffect(() => {
    let isMounted = true;

    const checkBackend = async () => {
      try {
        const { data } = await api.get('/health');
        if (isMounted) {
          setApiStatus({ state: 'online', message: data.message || 'Backend is online' });
        }
      } catch {
        if (isMounted) {
          setApiStatus({
            state: 'offline',
            message: 'Backend is unreachable. Start the server on port 5000.',
          });
        }
      }
    };

    checkBackend();
    return () => {
      isMounted = false;
    };
  }, []);

  const badgeStyles = {
    checking: 'bg-amber-50 text-amber-700 border-amber-200',
    online: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    offline: 'bg-rose-50 text-rose-700 border-rose-200',
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium">
          <span className={`rounded-full border px-2.5 py-0.5 ${badgeStyles[apiStatus.state]}`}>
            API: {apiStatus.state.toUpperCase()}
          </span>
          <span className="text-slate-600">{apiStatus.message}</span>
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Organize your work with DevOps Todo
        </h1>
        <p className="mt-4 max-w-2xl text-base text-slate-600">
          A full-stack MERN task management application containerized with Docker, tested with
          automated CI, and deployed to AWS EC2 via GitHub Actions.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/register"
            className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Create Account
          </Link>
          <Link
            to="/login"
            className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Sign In
          </Link>
        </div>
      </div>
    </main>
  );
}

export default Home;
