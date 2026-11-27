import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { HealthController } from "./modules/health/health.controller";
import { MockModule } from "./modules/mock/mock.module";
import { Church } from "./modules/churches/entities/church.entity";
import { ChurchAdmin } from "./modules/churches/entities/church-admin.entity";
import { ChurchFeature } from "./modules/churches/entities/church-feature.entity";
import { ChurchesModule } from "./modules/churches/churches.module";
import { PopupsModule } from "./modules/popups/popups.module";
import { Popup } from "./modules/popups/entities/popup.entity";
import { AiAssistantModule } from "./modules/ai-assistant/ai-assistant.module";
import { AnnouncementsModule } from "./modules/announcements/announcements.module";
import { Announcement } from "./modules/announcements/entities/announcement.entity";
import { AuthModule } from "./modules/auth/auth.module";
import { FloatingMessage } from "./modules/floating-messages/entities/floating-message.entity";
import { FloatingMessagesModule } from "./modules/floating-messages/floating-messages.module";
import { ImagesModule } from "./modules/images/images.module";
import { LayoutSetting } from "./modules/layout-settings/entities/layout-setting.entity";
import { LayoutSettingsModule } from "./modules/layout-settings/layout-settings.module";
import { NotificationsModule } from "./modules/notifications/notifications.module";
import { OAuthModule } from "./modules/oauth/oauth.module";
import { StorageModule } from "./modules/storage/storage.module";
import { User } from "./modules/users/entities/user.entity";
import { VideosModule } from "./modules/videos/videos.module";
import { PageGroup } from "./modules/page-groups/entities/page-group.entity";
import { PageGroupsModule } from "./modules/page-groups/page-groups.module";
import { VideoCategoriesModule } from "./modules/video-categories/video-categories.module";
import { FormField } from "./modules/form-fields/entities/form-field.entity";
import { Board } from "./modules/boards/entities/board.entity";
import { Post } from "./modules/boards/entities/post.entity";
import { PostMedia } from "./modules/boards/entities/post-media.entity";
import { BoardsModule } from "./modules/boards/boards.module";
import { FormType } from "./modules/form-fields/entities/form-type.entity";
import { FormFieldsModule } from "./modules/form-fields/form-fields.module";
import { FormSubmission } from "./modules/form-submissions/entities/form-submission.entity";
import { FormSubmissionsModule } from "./modules/form-submissions/form-submissions.module";
import { SiteConfig } from "./modules/site-config/entities/site-config.entity";
import { SiteConfigModule } from "./modules/site-config/site-config.module";
import { Invitation } from "./modules/invitations/entities/invitation.entity";
import { InvitationsModule } from "./modules/invitations/invitations.module";
import { HeroSlide } from "./modules/hero-slides/entities/hero-slide.entity";
import { HeroSlidesModule } from "./modules/hero-slides/hero-slides.module";
import { ContentPagesModule } from "./modules/content-pages/content-pages.module";
import { ContentCategory } from "./modules/content-pages/entities/content-category.entity";
import { ContentPage } from "./modules/content-pages/entities/content-page.entity";
import { ContentPageMedia } from "./modules/content-pages/entities/content-page-media.entity";
import { MediaCategory } from "./modules/media/entities/media-category.entity";
import { Media } from "./modules/media/entities/media.entity";
import { PublicHomeModule } from "./modules/public-home/public-home.module";
import { HomeMinistryItem } from "./modules/home-ministry/entities/home-ministry-item.entity";
import { HomeMinistryModule } from "./modules/home-ministry/home-ministry.module";
import { HomeNextGenItem } from "./modules/home-next-gen/entities/home-next-gen-item.entity";
import { HomeNextGenModule } from "./modules/home-next-gen/home-next-gen.module";
import { HomeCanaan } from "./modules/home-canaan/entities/home-canaan.entity";
import { HomeCanaanModule } from "./modules/home-canaan/home-canaan.module";
import { HomeWorshipSchedule } from "./modules/home-worship/entities/home-worship-schedule.entity";
import { HomeWorshipModule } from "./modules/home-worship/home-worship.module";

const dbUrl = process.env.DATABASE_URL ?? "";
const isDbEnabled =
  process.env.SKIP_DB !== "true" &&
  dbUrl.length > 0 &&
  !dbUrl.includes("user:password@host");

if (!isDbEnabled) {
  console.warn(
    "[AppModule] DB disabled - running in no-db mode (health endpoint only)"
  );
}

const dbModules = isDbEnabled
  ? [
      TypeOrmModule.forRoot({
        type: "mysql",
        url: dbUrl,
        entities: [
          User,
          Announcement,
          FloatingMessage,
          LayoutSetting,
          Church,
          ChurchAdmin,
          ChurchFeature,
          Popup,
          PageGroup,
          FormField,
          FormType,
          Board,
          Post,
          PostMedia,
          FormSubmission,
          SiteConfig,
          Invitation,
          HeroSlide,
          ContentCategory,
          ContentPage,
          ContentPageMedia,
          Media,
          MediaCategory,
          HomeMinistryItem,
          HomeNextGenItem,
          HomeCanaan,
          HomeWorshipSchedule,
        ],
        synchronize: false,
        logging: process.env.NODE_ENV === "development",
      }),
      AuthModule,
      OAuthModule,
      InvitationsModule,
      ChurchesModule,
      AnnouncementsModule,
      ImagesModule,
      VideosModule,
      FloatingMessagesModule,
      LayoutSettingsModule,
      PopupsModule,
      AiAssistantModule,
      StorageModule,
      NotificationsModule,
      PageGroupsModule,
      VideoCategoriesModule,
      FormFieldsModule,
      FormSubmissionsModule,
      BoardsModule,
      SiteConfigModule,
      HeroSlidesModule,
      ContentPagesModule,
      PublicHomeModule,
      HomeMinistryModule,
      HomeNextGenModule,
      HomeCanaanModule,
      HomeWorshipModule,
    ]
  : [];

@Module({
  controllers: [HealthController],
  imports: [...dbModules, ...(!isDbEnabled ? [MockModule] : [])],
})
export class AppModule {}
