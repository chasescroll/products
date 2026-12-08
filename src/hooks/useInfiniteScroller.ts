import React, { useEffect, useMemo, useState, useRef, useCallback } from "react";
import { useFetchData } from "@/hooks/useFetchData";
import { useQueryClient } from "@tanstack/react-query";
import lodash from "lodash";
import { cleanup } from "@/utils/cleanupObj"; 
import { bus } from "@/lib/bus";

interface Props {
  url: string;
  filter?: string;
  limit: number;
  array?: any;
  name: string; // required for stable query key
  search?: string;
  paramsObj?: any;
}

function useInfiniteScroller(props: Props) {
  const {
    url,
    filter = "id",
    limit,
    array,
    name,
    search,
    paramsObj = {},
  } = props;

  const [size, setSize] = useState(limit);
  const [inView, setInView] = useState(false);
  const [loading, setLoading] = useState(false);
  const [refetching, setRefetching] = useState(false);
  const [hasNextPage, setHasNextPage] = useState(true);
  const [results, setResults] = useState<any[]>([]);

  const intObserver = useRef<IntersectionObserver | null>(null);
  const queryClient = useQueryClient();

  // stable base key
  const baseKey = useMemo(() => [name], [name]);

  // cleaned params (stabilized by value so inline paramsObj literals do not churn)
  const cleanedParamsRaw = cleanup({ ...paramsObj, search });
  const paramsSignature = JSON.stringify(cleanedParamsRaw);
  const cleanedParams = useMemo(
    () => JSON.parse(paramsSignature),
    [paramsSignature]
  );

  const queryKey = useMemo(
    () => [name, size, cleanedParams],
    [name, size, cleanedParams]
  );

  const { data, isLoading, isError, refetch, isFetching } = useFetchData<any>({
    queryKey,
    endpoint: url,
    params: { size, ...cleanedParams },
  });

  // Reset pagination when filters/search change
  useEffect(() => {
    setSize(limit);
    setInView(false);
  }, [paramsSignature, limit]);

  // Intersection observer
  const ref = useCallback(
    (node: HTMLElement | null) => {
      if (intObserver.current) intObserver.current.disconnect();
      if (isLoading || isFetching || !hasNextPage) return;

      intObserver.current = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting && hasNextPage) {
          setInView(true);
        } else {
          setInView(false);
        }
      });

      if (node) intObserver.current.observe(node);
    },
    [isLoading, isFetching, hasNextPage]
  );

  // Increase size when sentinel enters view
  useEffect(() => {
    if (inView && hasNextPage && !isFetching && !isLoading) {
      setInView(false);
      setSize((prev) => prev + limit);
    }
  }, [inView, hasNextPage, isFetching, isLoading, limit]);

  // Merge and dedupe results
  useEffect(() => {
    if (data === undefined) return;
    const dataContent = array ? data : data?.content || [];

    if (dataContent?.length > 0) {
      setResults((prev) => {
        const mergedData = size !== limit ? [...prev, ...dataContent] : dataContent;
        return lodash.uniqBy(mergedData, filter);
      });

      const hasMore = array
        ? dataContent.length >= size
        : typeof data?.last === "boolean"
          ? !data.last
          : dataContent.length >= size;
      setHasNextPage(hasMore);
    } else if (size === limit) {
      setResults([]);
      setHasNextPage(false);
    } else {
      setHasNextPage(false);
    }
  }, [data, size, limit, filter, array]);

  // Manage loading vs refetching
  useEffect(() => {
    setLoading(results.length === 0 && isLoading);
    setRefetching(results.length > 0 && isLoading);
  }, [isLoading, results]);

  // ✅ Listen for global REFRESH events
  useEffect(() => {
    const handler = (target: string) => {
      if (target === name) {
        setSize(limit);   // reset pagination
        refetch();        // force refetch
      }
    };

    bus.on("REFRESH", handler);
    return () => {
      bus.off("REFRESH", handler);
    };
  }, [name, limit, refetch]);

  return {
    data,
    isLoading: loading,
    results,
    ref,
    isError,
    isRefetching: refetching,
    // expose local refetch too
    refetch,
    queryKey: baseKey,
  };
}

export default useInfiniteScroller;
