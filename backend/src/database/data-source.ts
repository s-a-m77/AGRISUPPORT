import "reflect-metadata";
import "dotenv/config";

import { DataSource } from "typeorm";

import { Alert } from "../entities/alert.entity";
import { Farm } from "../entities/farm.entity";
import { FarmObservation } from "../entities/farm-observation.entity";
import { Profile } from "../entities/profile.entity";
import { User } from "../entities/user.entity";
import { AiChatMessage } from "../entities/ai-chat-message.entity";

import { InitialSchema1710000000000 } from "./migrations/1710000000000-initial-schema";
import { FarmBoundary1762940000000 } from "./migrations/1762940000000-farm-boundary";
import { AiChatHistory1762950000000 } from "./migrations/1762950000000-ai-chat-history";
import { ProfileOnboarding1762960000000 } from "./migrations/1762960000000-profile-onboarding";
import { AiChatConversations1762970000000 } from "./migrations/1762970000000-ai-chat-conversations";
import { SatelliteObservationMetadata1762980000000 } from "./migrations/1762980000000-satellite-observation-metadata";

// Ensure the database connection string exists.
const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error(
    "DATABASE_URL is missing. Please configure it in your environment variables.",
  );
}

const AppDataSource = new DataSource({
  type: "postgres",

  // Supabase PostgreSQL connection
  url: databaseUrl,

  // SSL configuration for Supabase
  ssl: {
    rejectUnauthorized: false,
  },

  // Database entities
  entities: [
    Alert,
    Farm,
    FarmObservation,
    Profile,
    User,
    AiChatMessage,
  ],

  // Database migrations
  migrations: [
    InitialSchema1710000000000,
    FarmBoundary1762940000000,
    AiChatHistory1762950000000,
    ProfileOnboarding1762960000000,
    AiChatConversations1762970000000,
    SatelliteObservationMetadata1762980000000,
  ],

  // Always manage production schema through migrations.
  synchronize: false,

  // Migrations are executed manually.
  migrationsRun: false,

  logging: false,
});

export default AppDataSource;