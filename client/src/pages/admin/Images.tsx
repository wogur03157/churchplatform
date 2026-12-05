import { useRef, useState, type ChangeEvent } from "react";
import { api } from "@/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCRUD } from "@/hooks/useCRUD";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Edit, Home, Plus, Trash2, Upload } from "lucide-react";
import type { Image, VideoCategory } from "@shared/entities";
import { shrink } from "@/lib/imageUpload";

/**
 * 같은 분류로 사진 여러 장을 한 번에 올립니다(부서·행복한대학 사진 슬라이드용).
 * 근거: 피드백 체크리스트 ⑤ 어드민에서 부서/행복한대학 사진 업로드·삭제
 */
function BulkPhotoUpload({ categories, existing }: { categories: VideoCategory[]; existing: Image[] }) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [progress, setProgress] = useState<string | null>(null);

  const upload = async () => {
    const cat = categories.find((c) => c.slug === category);
    if (!cat) return toast.error("분류를 선택해 주세요.");
    if (files.length === 0) return toast.error("사진을 선택해 주세요.");
    const inCategory = existing.filter((img) => img.category === cat.slug);
    let order = inCategory.reduce((max, img) => Math.max(max, img.displayOrder ?? 0), 0);
    let done = 0;
    try {
      for (const file of files) {
        setProgress(`${done + 1} / ${files.length} 올리는 중…`);
        const { base64, mimeType } = await shrink(file);
        order += 10;
        await api.post("/images", {
          title: `${cat.name} ${inCategory.length + done + 1}`,
          description: "",
          fileData: base64,
          mimeType,
          fileSize: Math.round((base64.length * 3) / 4),
          status: "published",
          displayOrder: order,
          showOnHome: false,
          category: cat.slug,
        });
        done += 1;
      }
      toast.success(`${done}장을 올렸습니다.`);
      setOpen(false);
      setFiles([]);
    } catch (e: any) {
      toast.error(`${done}장까지 올리고 멈췄습니다: ${e?.message ?? "오류"}`);
    } finally {
      setProgress(null);
      qc.invalidateQueries({ queryKey: ["images"] });
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !progress && setOpen(v)}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Upload className="mr-2 h-4 w-4" />사진 여러 장 올리기
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>사진 여러 장 올리기</DialogTitle>
          <DialogDescription>
            고른 분류로 한 번에 올리고 바로 공개합니다. 부서·행복한대학 사진 분류에 사진이 있으면 홈페이지 슬라이드가 이 사진으로 바뀝니다.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label>분류</Label>
            <select
              className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">선택해 주세요</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <Label>사진 (여러 장 선택 가능 · 고른 순서대로 뒤에 붙습니다)</Label>
            <Input
              className="mt-1"
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
            />
            {files.length > 0 && <p className="text-xs text-muted-foreground mt-1">{files.length}장 선택됨</p>}
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" disabled={!!progress} onClick={() => setOpen(false)}>취소</Button>
          <Button disabled={!!progress} onClick={upload}>{progress ?? "올리기"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminImages() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<"published" | "draft">("draft");
  const [displayOrder, setDisplayOrder] = useState(0);
  const [showOnHome, setShowOnHome] = useState(false);
  const [category, setCategory] = useState("none");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const qc = useQueryClient();

  const homeToggleMutation = useMutation({
    mutationFn: ({ id, value }: { id: number; value: boolean }) =>
      api.patch<Image>(`/images/${id}`, { showOnHome: value }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["images"] }),
    onError: (error: any) => toast.error(error.message),
  });

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setStatus("draft");
    setDisplayOrder(0);
    setShowOnHome(false);
    setCategory("none");
    setSelectedFile(null);
    setPreviewUrl("");
    setEditingId(null);
    setIsCreateOpen(false);
    setIsEditOpen(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const { createMutation, updateMutation, confirmDelete } = useCRUD({
    queryKey: "images",
    path: "images",
    entityName: "이미지",
    onSuccess: resetForm,
  });

  const { data: images, isLoading } = useQuery({
    queryKey: ["images"],
    queryFn: () => api.get<Image[]>("/images"),
  });

  // 이미지용 분류만 (영상용 설교 분류는 제외)
  const { data: categories } = useQuery({
    queryKey: ["video-categories", "image"],
    queryFn: () => api.get<VideoCategory[]>("/video-categories?mediaType=image"),
  });
  const [filterCategory, setFilterCategory] = useState("all");
  const visibleImages = (images ?? []).filter((img) =>
    filterCategory === "all" ? true : filterCategory === "none" ? !img.category : img.category === filterCategory,
  );

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      toast.error("이미지 파일만 업로드할 수 있습니다.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error("파일 크기는 10MB 이하여야 합니다.");
      return;
    }

    setSelectedFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setPreviewUrl(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleUpload = async () => {
    if (!title.trim()) {
      toast.error("제목을 입력해 주세요.");
      return;
    }

    if (!selectedFile) {
      toast.error("이미지 파일을 선택해 주세요.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = (reader.result as string).split(",")[1];
      createMutation.mutate({
        title,
        description,
        fileData: base64,
        mimeType: selectedFile.type,
        fileSize: selectedFile.size,
        status,
        displayOrder,
        showOnHome,
        category: category === "none" ? null : category,
      });
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleEdit = (image: Image) => {
    setEditingId(image.id);
    setTitle(image.title);
    setDescription(image.description ?? "");
    setStatus(image.status);
    setDisplayOrder(image.displayOrder);
    setShowOnHome(image.showOnHome);
    setCategory(image.category ?? "none");
    setPreviewUrl(image.url);
    setIsEditOpen(true);
  };

  const handleUpdate = () => {
    if (!editingId || !title.trim()) {
      toast.error("제목을 입력해 주세요.");
      return;
    }

    updateMutation.mutate({
      id: editingId,
      title,
      description,
      status,
      displayOrder,
      showOnHome,
      category: category === "none" ? null : category,
    });
  };

  const categorySelect = (
    <div>
      <Label htmlFor="category">카테고리</Label>
      <Select value={category} onValueChange={setCategory}>
        <SelectTrigger id="category" className="mt-1">
          <SelectValue placeholder="카테고리 선택" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="none">없음</SelectItem>
          {(categories ?? []).map((item) => (
            <SelectItem key={item.id} value={item.slug}>
              {item.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">부서/사역별 사진</h1>
          <p className="text-muted-foreground mt-2">다음세대 부서와 행복한대학 페이지의 사진 슬라이드에 들어갈 사진을 관리합니다.</p>
        </div>
        <div className="flex gap-2">
        <BulkPhotoUpload categories={categories ?? []} existing={images ?? []} />
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="mr-2 h-4 w-4" />이미지 업로드
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>이미지 업로드</DialogTitle>
              <DialogDescription>새 이미지를 업로드합니다.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="file">이미지 파일</Label>
                <div className="mt-2">
                  <Input ref={fileInputRef} id="file" type="file" accept="image/*" onChange={handleFileChange} />
                </div>
                {previewUrl && (
                  <div className="mt-4">
                    <img src={previewUrl} alt="Preview" className="max-w-full h-auto rounded-lg elegant-shadow" />
                  </div>
                )}
              </div>
              <div>
                <Label htmlFor="title">제목</Label>
                <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="이미지 제목" />
              </div>
              <div>
                <Label htmlFor="description">설명</Label>
                <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="이미지 설명" rows={3} />
              </div>
              <div>
                <Label htmlFor="displayOrder">표시 순서</Label>
                <Input id="displayOrder" type="number" value={displayOrder} onChange={(e) => setDisplayOrder(parseInt(e.target.value) || 0)} />
              </div>
              {categorySelect}
              <div className="flex items-center space-x-2">
                <Switch id="published" checked={status === "published"} onCheckedChange={(value) => setStatus(value ? "published" : "draft")} />
                <Label htmlFor="published">즉시 공개</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch id="showOnHome" checked={showOnHome} onCheckedChange={setShowOnHome} />
                <Label htmlFor="showOnHome">메인 갤러리에 노출</Label>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateOpen(false)}>취소</Button>
              <Button onClick={handleUpload} disabled={createMutation.isPending}>
                {createMutation.isPending ? "업로드 중..." : "업로드"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        {[{ slug: "all", name: "전체" }, ...(categories ?? []), { slug: "none", name: "분류 없음" }].map((c) => (
          <button
            key={c.slug}
            onClick={() => setFilterCategory(c.slug)}
            className={`px-3 py-1 rounded-full text-sm border transition-colors ${
              filterCategory === c.slug ? "bg-primary text-primary-foreground border-primary" : "bg-background hover:bg-muted"
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">불러오는 중...</p>
        </div>
      ) : visibleImages.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleImages.map((image) => (
            <Card key={image.id} className="elegant-shadow overflow-hidden">
              <div className="aspect-video relative overflow-hidden bg-muted">
                <img src={image.url} alt={image.title} className="w-full h-full object-cover" />
              </div>
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="flex items-center gap-2 text-base flex-wrap">
                      <span className="truncate">{image.title}</span>
                      {image.status === "published" && (
                        <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">공개</span>
                      )}
                      {image.category && (
                        <Badge variant="outline" className="text-xs">
                          {(categories ?? []).find((c) => c.slug === image.category)?.name ?? image.category}
                        </Badge>
                      )}
                    </CardTitle>
                    <CardDescription className="text-xs">순서: {image.displayOrder}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {image.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{image.description}</p>
                )}
                <div className="flex gap-2">
                  <Button
                    variant={image.showOnHome ? "default" : "outline"}
                    size="sm"
                    className="flex-shrink-0"
                    title="메인 노출 여부"
                    disabled={homeToggleMutation.isPending}
                    onClick={() => homeToggleMutation.mutate({ id: image.id, value: !image.showOnHome })}
                  >
                    <Home className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleEdit(image)} className="flex-1">
                    <Edit className="h-4 w-4 mr-1" />수정
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => confirmDelete(image.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="elegant-shadow">
          <CardContent className="py-12 text-center">
            <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">아직 등록된 이미지가 없습니다.</p>
          </CardContent>
        </Card>
      )}

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>이미지 수정</DialogTitle>
            <DialogDescription>이미지 정보를 수정합니다.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {previewUrl && <img src={previewUrl} alt="Preview" className="max-w-full h-auto rounded-lg elegant-shadow" />}
            <div>
              <Label htmlFor="edit-title">제목</Label>
              <Input id="edit-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="이미지 제목" />
            </div>
            <div>
              <Label htmlFor="edit-description">설명</Label>
              <Textarea id="edit-description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="이미지 설명" rows={3} />
            </div>
            <div>
              <Label htmlFor="edit-displayOrder">표시 순서</Label>
              <Input id="edit-displayOrder" type="number" value={displayOrder} onChange={(e) => setDisplayOrder(parseInt(e.target.value) || 0)} />
            </div>
            {categorySelect}
            <div className="flex items-center space-x-2">
              <Switch id="edit-published" checked={status === "published"} onCheckedChange={(value) => setStatus(value ? "published" : "draft")} />
              <Label htmlFor="edit-published">공개 상태</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch id="edit-showOnHome" checked={showOnHome} onCheckedChange={setShowOnHome} />
              <Label htmlFor="edit-showOnHome">메인 갤러리에 노출</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditOpen(false)}>취소</Button>
            <Button onClick={handleUpdate} disabled={updateMutation.isPending}>
              {updateMutation.isPending ? "수정 중..." : "수정"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

