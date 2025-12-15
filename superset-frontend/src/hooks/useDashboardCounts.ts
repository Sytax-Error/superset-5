import { useState, useRef, useCallback } from 'react';
import { SupersetClient } from '@superset-ui/core';

export const useDashboardCounts = () => {
  // cache prevents re-fetching and gives instant UI
  const cacheRef: any = useRef(null);

  const [counts, setCounts] = useState({
    all: 0,
    published: 0,
    draft: 0,
  });

  const [loading, setLoading] = useState({
    all: false,
    published: false,
    draft: false,
  });

  const fetchCounts = useCallback(async () => {
    // 🚀 If we have cached data → instant UI, no loader
    if (cacheRef.current) {
      setCounts(cacheRef.current); // instantly update UI
      return;
    }

    // otherwise load from API
    setLoading({ all: true, published: true, draft: true });

    try {
      const [all, published, draft] = await Promise.all([
        SupersetClient.get({ endpoint: '/api/v1/dashboard/' }),
        SupersetClient.get({
          endpoint:
            '/api/v1/dashboard/?q=(filters:!((col:published,opr:eq,value:!t)))',
        }),
        SupersetClient.get({
          endpoint:
            '/api/v1/dashboard/?q=(filters:!((col:published,opr:eq,value:!f)))',
        }),
      ]);

      const newCounts = {
        all: all.json.count,
        published: published.json.count,
        draft: draft.json.count,
      };

      setCounts(newCounts);
      cacheRef.current = newCounts; // 🚀 store cache → faster next UI
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error('Dashboard fetch failed:', e);
    } finally {
      setLoading({ all: false, published: false, draft: false });
    }
  }, []);

  return { counts, loading, fetchCounts };
};
