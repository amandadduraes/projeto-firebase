import {
  collection,
  onSnapshot,
  orderBy,
  query,
  type DocumentData,
  type FirestoreError,
  type QueryConstraint,
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { db } from '../lib/firebase';

type FirestoreListState<T> = {
  data: T[];
  loading: boolean;
  error: FirestoreError | null;
};

export const useFirestoreList = <T extends { id: string }>(
  collectionName: string,
  constraints: QueryConstraint[],
  defaultOrderField = 'createdAt',
): FirestoreListState<T> => {
  const [state, setState] = useState<FirestoreListState<T>>({
    data: [],
    loading: true,
    error: null,
  });

  useEffect(() => {
    if (!db) {
      setState({ data: [], loading: false, error: null });
      return undefined;
    }

    const q = query(
      collection(db, collectionName),
      ...constraints,
      orderBy(defaultOrderField, defaultOrderField === 'name' ? 'asc' : 'desc'),
    );

    return onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...(doc.data() as DocumentData),
        })) as T[];
        setState({ data, loading: false, error: null });
      },
      (error) => setState((current) => ({ ...current, loading: false, error })),
    );
  }, [collectionName, constraints, defaultOrderField]);

  return state;
};
