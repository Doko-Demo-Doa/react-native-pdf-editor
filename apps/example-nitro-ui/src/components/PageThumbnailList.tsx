import type { Image as NitroImage } from 'nitro-ui-renderer/hybrids';

import {
  createListDataSource,
  Image,
  List,
  TapGestureRecognizer,
  Text,
  View,
  type ListRenderers,
} from 'nitro-ui-renderer';
import { useEffect, useMemo, useRef, useState } from 'react';

import { renderPageThumbnail } from '../pdfService';
import { useAppTheme } from '../theme';

const MAX_CACHED_THUMBNAILS = 36;
const thumbnailCache = new Map<string, NitroImage>();
const inFlight = new Map<string, Promise<NitroImage>>();

function getCachedThumbnail(key: string): NitroImage | undefined {
  const hit = thumbnailCache.get(key);
  if (hit) {
    // Refresh LRU order.
    thumbnailCache.delete(key);
    thumbnailCache.set(key, hit);
  }
  return hit;
}

function loadThumbnail(path: string, pageIndex: number): Promise<NitroImage> {
  const key = `${path}:${pageIndex}`;
  const cached = getCachedThumbnail(key);
  if (cached) {
    return Promise.resolve(cached);
  }
  const existing = inFlight.get(key);
  if (existing) {
    return existing;
  }
  const promise = renderPageThumbnail(path, pageIndex)
    .then((img) => {
      if (thumbnailCache.size >= MAX_CACHED_THUMBNAILS) {
        const oldestKey = thumbnailCache.keys().next().value;
        if (oldestKey !== undefined) {
          thumbnailCache.delete(oldestKey);
        }
      }
      thumbnailCache.set(key, img);
      return img;
    })
    .finally(() => {
      inFlight.delete(key);
    });
  inFlight.set(key, promise);
  return promise;
}

interface ThumbnailCellData {
  documentPath: string;
  pageIndex: number;
  selected: boolean;
}

interface ThumbnailRowTypes {
  page: ThumbnailCellData;
}

export interface PageThumbnailListProps {
  documentPath: string;
  pageCount: number;
  selectedIndex: number;
  disabled?: boolean;
  onSelectPage: (index: number) => void;
}

function ThumbnailCell({
  data,
  disabled,
  onSelect,
}: {
  data: ThumbnailCellData;
  disabled: boolean;
  onSelect: (index: number) => void;
}) {
  const theme = useAppTheme();
  const cacheKey = `${data.documentPath}:${data.pageIndex}`;
  const [thumbnail, setThumbnail] = useState<NitroImage | undefined>(() =>
    getCachedThumbnail(cacheKey)
  );

  useEffect(() => {
    const cached = getCachedThumbnail(cacheKey);
    if (cached) {
      setThumbnail(cached);
      return;
    }
    setThumbnail(undefined);
    let cancelled = false;
    loadThumbnail(data.documentPath, data.pageIndex)
      .then((img) => {
        if (!cancelled) {
          setThumbnail(img);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [cacheKey, data.documentPath, data.pageIndex]);

  const gestureRecognizers = useMemo(() => {
    const tap = new TapGestureRecognizer();
    tap.numberOfTapsRequired = 1;
    tap.onTap = () => {
      if (!disabled) {
        onSelect(data.pageIndex);
      }
    };
    return [tap];
  }, [data.pageIndex, disabled, onSelect]);

  return (
    <View
      layout={{
        width: 84,
        height: 122,
        paddingRight: 10,
      }}
    >
      <View
        gestureRecognizers={gestureRecognizers}
        layout={{
          flex: 1,
          padding: 6,
          borderWidth: data.selected ? 2 : 1,
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
        style={{
          background: data.selected ? theme.accentSoft : theme.surface,
          borderColor: data.selected ? theme.accent : theme.border,
          cornerRadius: 12,
        }}
      >
        <View
          layout={{
            width: 60,
            height: 82,
            borderWidth: 1,
            alignItems: 'center',
            justifyContent: 'center',
          }}
          style={{
            background: 0xffffffff,
            borderColor: theme.border,
            cornerRadius: 6,
          }}
        >
          {thumbnail ? (
            <Image
              image={thumbnail}
              resizeMode="contain"
              layout={{ width: 58, height: 80 }}
            />
          ) : (
            <Text fontSize={11} color={theme.textSecondary}>
              ...
            </Text>
          )}
        </View>
        <Text
          fontSize={12}
          fontWeight={data.selected ? 'bold' : 'semibold'}
          color={data.selected ? theme.accent : theme.textSecondary}
        >
          {`${data.pageIndex + 1}`}
        </Text>
      </View>
    </View>
  );
}

export function PageThumbnailList({
  documentPath,
  pageCount,
  selectedIndex,
  disabled = false,
  onSelectPage,
}: PageThumbnailListProps) {
  const dataSource = useMemo(
    () => createListDataSource<ThumbnailRowTypes>(),
    []
  );
  const onSelectRef = useRef(onSelectPage);
  onSelectRef.current = onSelectPage;
  const disabledRef = useRef(disabled);
  disabledRef.current = disabled;

  useEffect(() => {
    const items = Array.from({ length: pageCount }, (_, i) => ({
      type: 'page' as const,
      key: `${documentPath}:${i}`,
      width: 84,
      height: 122,
      data: {
        documentPath,
        pageIndex: i,
        selected: i === selectedIndex,
      },
    }));
    dataSource.replaceData(items);
  }, [dataSource, documentPath, pageCount, selectedIndex]);

  const renderers = useMemo<ListRenderers<ThumbnailRowTypes>>(
    () => ({
      page: ({ item }) => (
        <ThumbnailCell
          data={item.data}
          disabled={disabledRef.current}
          onSelect={(idx) => onSelectRef.current(idx)}
        />
      ),
    }),
    []
  );

  return (
    <View layout={{ width: '100%', height: 126 }}>
      <List
        dataSource={dataSource}
        renderers={renderers}
        horizontal
        estimatedItemSize={84}
        showsHorizontalScrollIndicator={false}
        layout={{ flex: 1 }}
      />
    </View>
  );
}
