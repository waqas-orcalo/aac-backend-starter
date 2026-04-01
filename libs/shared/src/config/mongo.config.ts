import { ConfigService } from '@nestjs/config';
import { MongooseModuleOptions } from '@nestjs/mongoose';

export const mongoConfig = (configService: ConfigService): MongooseModuleOptions => ({
  uri: configService.get<string>('DATABASE_URL'),
  connectionFactory: (connection) => {
    connection.on('connected', () => {
      console.log('✅  MongoDB connected');
    });
    connection.on('disconnected', () => {
      console.warn('⚠️  MongoDB disconnected');
    });
    connection.on('error', (err: Error) => {
      console.error('❌  MongoDB error:', err.message);
    });
    return connection;
  },
});
