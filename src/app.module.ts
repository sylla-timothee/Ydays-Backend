import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { RegisterModule } from './register/register.module';
import { PasswordModule } from './password/password.module';

@Module({
  imports: [RegisterModule, PasswordModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
