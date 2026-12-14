import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";

import configuration from "./configuration";

import { HealthModule } from "./health/health.module";
import { AuthModule } from "./auth/auth.module";
import { DataModule } from "./data/data.module";
import { AiModule } from "./ai/ai.module";
import { SatelliteModule } from "./satellite/satellite.module";

import { Alert } from "./entities/alert.entity";
import { Farm } from "./entities/farm.entity";
import { FarmObservation } from "./entities/farm-observation.entity";
import { Profile } from "./entities/profile.entity";
import { User } from "./entities/user.entity";
import { AiChatMessage } from "./entities/ai-chat-message.entity";

import { InitialSchema1710000000000 } from "./database/migrations/1710000000000-initial-schema";
import { FarmBoundary1762940000000 } from "./database/migrations/1762940000000-farm-boundary";
import { AiChatHistory1762950000000 } from "./database/migrations/1762950000000-ai-chat-history";
import { ProfileOnboarding1762960000000 } from "./database/migrations/1762960000000-profile-onboarding";
import { AiChatConversations1762970000000 } from "./database/migrations/1762970000000-ai-chat-conversations";
import { SatelliteObservationMetadata1762980000000 } from "./database/migrations/1762980000000-satellite-observation-metadata";

@Module({
  imports: [
    // Global application configuration
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      envFilePath: [".env"],
      cache: true,
    }),

    // PostgreSQL database configuration
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],

      useFactory: (config: ConfigService) => ({
        type: "postgres" as const,

        // Use one complete PostgreSQL connection string
        url: config.getOrThrow<string>("DATABASE_URL"),

        entities: [
          Alert,
          Farm,
          FarmObservation,
          Profile,
          User,
          AiChatMessage,
        ],

        migrations: [
          InitialSchema1710000000000,
          FarmBoundary1762940000000,
          AiChatHistory1762950000000,
          ProfileOnboarding1762960000000,
          AiChatConversations1762970000000,
          SatelliteObservationMetadata1762980000000,
        ],

        // Database schema is managed through migrations
        synchronize: false,

        // Run migrations separately, not during Vercel startup
        migrationsRun: false,

        // PostgreSQL SSL connection
        ssl: {
          rejectUnauthorized: false,
        },

        // Connection settings
        retryAttempts: 5,
        retryDelay: 3000,

        extra: {
          max: 5,
        },
      }),
    }),

    HealthModule,
    AuthModule,
    DataModule,
    AiModule,
    SatelliteModule,
  ],
})
export class AppModule {}