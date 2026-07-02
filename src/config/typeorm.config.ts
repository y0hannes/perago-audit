import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { config } from 'dotenv';
import { AuditLogEntity } from '../audit/entities/audit-log.entity';

config();

const configService = new ConfigService();

export default new DataSource({
  type: 'postgres',
  url: configService.get<string>('DATABASE_URL'),
  entities: [AuditLogEntity],
  migrations: [__dirname + '/../migrations/*{.ts,.js}'],
  synchronize: false,
  ssl: true,
  extra: {
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 30000,
  },
});
