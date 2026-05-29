import { onAuthStateChanged, type User } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { auth, hasFirebaseConfig } from '../lib/firebase';

type AuthState = {
  user: User | null;
  loading: boolean;
};

export const useAuth = (): AuthState => {
  const [state, setState] = useState<AuthState>({ user: null, loading: true });

  useEffect(() => {
    if (!hasFirebaseConfig || !auth) {
      setState({ user: null, loading: false });
      return undefined;
    }

    return onAuthStateChanged(auth, (user) => {
      setState({ user, loading: false });
    });
  }, []);

  return state;
};
