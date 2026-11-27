import { Inject, Injectable } from "@nestjs/common";
import { MediaService } from "../media/media.service";

@Injectable()
export class VideoCategoriesService {
  constructor(
    @Inject(MediaService)
    private readonly mediaService: MediaService,
  ) {}

  findAll(mediaType?: "video" | "image") {
    return this.mediaService.listMediaCategories(mediaType);
  }

  findOne(id: number) {
    return this.mediaService.findMediaCategory(id);
  }

  create(data: { name: string; slug: string; displayOrder?: number; mediaType?: "video" | "image" | null }) {
    return this.mediaService.createMediaCategory(data);
  }

  async update(id: number, data: { name?: string; slug?: string; displayOrder?: number; mediaType?: "video" | "image" | null }) {
    await this.mediaService.updateMediaCategory(id, data);
  }

  async remove(id: number) {
    await this.mediaService.removeMediaCategory(id);
  }
}
