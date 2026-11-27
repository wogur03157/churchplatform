import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { DEFAULT_MINISTRY_POSTS, DEFAULT_NOTICE_POSTS, noticeImages } from "@/data/siteContent";

/**
 * 게시판(교회소식·사역갤러리) 공개 데이터.
 * DB에 발행된 글이 있으면 DB, 없으면 지금 정적 데이터(siteContent.ts)를 씁니다.
 * 근거: 2차 결정 Q11, 3차 결정 5-7
 */
export type PostBlock =
  | { type: "text"; heading?: string; body: string }
  | { type: "images"; urls: string[] }
  | { type: "youtube"; url: string }
  | { type: "quote"; text: string; source?: string };

export type BoardKey = "notice" | "gallery";

export type BoardRow = {
  id: number;
  key: BoardKey;
  name: string;
  type: "notice" | "gallery";
  categories: string[] | null;
};

export type PostRow = {
  id: number;
  boardKey: BoardKey;
  category: string | null;
  title: string;
  summary: string | null;
  thumbnailUrl: string | null;
  images: string[];
  blocks: PostBlock[];
  postDate: string;
  status: "published" | "draft";
};

/** 공개 화면이 쓰는 모양 (기존 정적 데이터와 같은 이름) */
export type PublicPost = {
  id: number;
  title: string;
  category: string;
  date: string;
  img: string;
  images: string[];
  desc: string;
  blocks: PostBlock[];
};

function fromDb(p: PostRow): PublicPost {
  const images = p.images ?? [];
  return {
    id: p.id,
    title: p.title,
    category: p.category ?? "",
    date: p.postDate,
    img: p.thumbnailUrl ?? images[0] ?? "",
    images: images.length ? images : p.thumbnailUrl ? [p.thumbnailUrl] : [],
    desc: p.summary ?? "",
    blocks: p.blocks ?? [],
  };
}

const STATIC_NOTICE: PublicPost[] = DEFAULT_NOTICE_POSTS.map((p) => ({
  id: p.id,
  title: p.title,
  category: p.category,
  date: p.date,
  img: p.img,
  images: noticeImages(p),
  desc: p.desc,
  blocks: [],
}));

/** 정적 사역갤러리 글의 상세 본문(예전에 화면 코드에 고정되어 있던 내용)을 블록으로 옮긴 것 */
const GALLERY_SAMPLE_IMAGES: Record<string, string[]> = {
  사랑나눔: [
    "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?q=80&w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?q=80&w=600&auto=format&fit=crop",
  ],
  다음세대: [
    "https://images.unsplash.com/photo-1502086223501-7ea6ecd79368?q=80&w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1516627145497-ae6968895b74?q=80&w=600&auto=format&fit=crop",
  ],
  "문화/양육": [
    "https://images.unsplash.com/photo-1511067007398-7e4b90a6155e?q=80&w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?q=80&w=800&auto=format&fit=crop",
  ],
  주민사랑: [
    "https://images.unsplash.com/photo-1532996127006-29141084ca39?q=80&w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1504159506876-f8338247a14a?q=80&w=600&auto=format&fit=crop",
  ],
  "교육/양육": [
    "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?q=80&w=600&auto=format&fit=crop",
  ],
  선교: [
    "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?q=80&w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1509099836639-18ba1795216d?q=80&w=600&auto=format&fit=crop",
  ],
  찬양: [
    "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?q=80&w=600&auto=format&fit=crop",
  ],
};

function sampleGalleryBlocks(post: { img: string; category: string }): PostBlock[] {
  const extra = (GALLERY_SAMPLE_IMAGES[post.category] ?? GALLERY_SAMPLE_IMAGES["사랑나눔"]).filter((u) => u !== post.img);
  return [
    {
      type: "text",
      heading: "나눔의 기쁨이 싹트는 은혜로운 순간들",
      body: "영신교회 공동체 성도들의 기쁜 동참 속에 진행된 이번 사역은 일회성의 섬김을 넘어, 주님의 사랑을 삶의 자리에서 성실하게 구현하는 소중한 시간이었습니다. 우리의 작은 섬김이 씨앗이 되어 영과 육의 회복을 일구고, 마침내 풍성한 하늘의 열매들을 거둘 수 있기를 고대합니다.",
    },
    ...(extra[0] ? [{ type: "images" as const, urls: [extra[0]] }] : []),
    {
      type: "text",
      body: "각 파트에서 보이지 않는 곳까지 수고해주신 모든 봉사자분들의 손길 위에 하늘의 위로와 기쁨이 충만하게 머무시길 기원합니다. 영신교회는 언제나 이웃을 사랑하며 영생의 소망을 나누는 따뜻한 소통의 사역을 멈추지 않고 이어가겠습니다.",
    },
    ...(extra[1] ? [{ type: "images" as const, urls: [extra[1]] }] : []),
    {
      type: "quote",
      text: "서로 사랑하며 격려하고, 선한 일에 더욱 열심을 내는 복된 성도의 삶이 되기를 축복합니다.",
      source: "영신교회 교우 일동",
    },
  ];
}

const STATIC_GALLERY: PublicPost[] = DEFAULT_MINISTRY_POSTS.map((p) => ({
  id: p.id,
  title: p.title,
  category: p.category,
  date: p.date,
  img: p.img,
  images: [p.img],
  desc: p.desc,
  blocks: sampleGalleryBlocks(p),
}));

const STATIC_POSTS: Record<BoardKey, PublicPost[]> = { notice: STATIC_NOTICE, gallery: STATIC_GALLERY };

export function usePublicBoard(boardKey: BoardKey) {
  const posts = useQuery({
    queryKey: ["posts", "public", boardKey],
    queryFn: () => api.get<PostRow[]>(`/posts?board=${boardKey}`),
    staleTime: 60 * 1000,
    retry: 1,
  });
  const boards = useQuery({
    queryKey: ["boards"],
    queryFn: () => api.get<BoardRow[]>("/boards"),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
  const dbPosts = posts.data ?? [];
  const useDb = dbPosts.length > 0;
  const board = boards.data?.find((b) => b.key === boardKey);
  return {
    isLoading: posts.isLoading,
    fromDb: useDb,
    posts: useDb ? dbPosts.map(fromDb) : STATIC_POSTS[boardKey],
    /** DB 게시판 분류. 없으면 null (화면 기본값 사용) */
    categories: useDb ? board?.categories ?? null : null,
  };
}
